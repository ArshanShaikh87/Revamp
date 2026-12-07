import ENV from '../../../config/env';

/**
 * Shared fetch wrapper for all Quality-Process submodules.
 * Components never call fetch directly; domain service files (complaintApi.js ...) use this.
 *
 *  - credentials: 'same-origin' so the express session cookie is sent
 *    (needs same origin: Vite proxy in dev, reverse proxy in prod)
 *  - postForm -> urlencoded (legacy $.ajax default), postJson -> JSON, upload -> multipart
 *  - Paths are relative to the backend root, e.g. '/qlPro/get_qlty_data';
 *    ENV.API_PREFIX ('/bpmn') is added automatically.
 */
export class HttpError extends Error {
  constructor(message, { status, data } = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.data = data;
  }
}

export const buildUrl = (path, params) => {
  const base = /^https?:\/\//i.test(path)
    ? path
    : `${ENV.QUALITY_API_BASE_URL}${ENV.API_PREFIX}${path.startsWith('/') ? path : `/${path}`}`;
  if (!params) return base;
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) qs.append(k, v);
  });
  const s = qs.toString();
  return s ? `${base}${base.includes('?') ? '&' : '?'}${s}` : base;
};

async function parse(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text; // some legacy endpoints reply with plain text
  }
}

export async function request(path, { method = 'GET', params, headers, body, signal } = {}) {
  const res = await fetch(buildUrl(path, params), { method, headers, body, signal, credentials: 'same-origin' });
  const data = await parse(res);
  if (!res.ok) throw new HttpError(`Request failed (${res.status})`, { status: res.status, data });
  return data;
}

/**
 * Adds one value to URLSearchParams using bracket notation, the same format
 * jQuery.ajax produced: { data: { uid: 1 } } -> data[uid]=1, { ids: [1, 2] } -> ids[]=1&ids[]=2.
 * null / undefined become '' (like jQuery) because the legacy backend compares fields with ''.
 * Arrays: plain values -> ids[]=1, objects -> arr[0][n_id]=5 (the same as jQuery).
 */
const appendFormValue = (params, key, value) => {
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      const isObject = item !== null && typeof item === 'object';
      appendFormValue(params, isObject ? `${key}[${index}]` : `${key}[]`, item);
    });
  } else if (value !== null && typeof value === 'object') {
    Object.entries(value).forEach(([childKey, childValue]) => appendFormValue(params, `${key}[${childKey}]`, childValue));
  } else {
    params.append(key, value ?? '');
  }
};

const toUrlEncoded = (data = {}) => {
  const params = new URLSearchParams();
  Object.entries(data).forEach(([key, value]) => appendFormValue(params, key, value));
  return params.toString();
};

export const api = {
  get: (path, params, opts) => request(path, { ...opts, method: 'GET', params }),
  postForm: (path, data, opts) =>
    request(path, { ...opts, method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...opts?.headers }, body: toUrlEncoded(data) }),
  postJson: (path, data, opts) =>
    request(path, { ...opts, method: 'POST', headers: { 'Content-Type': 'application/json', ...opts?.headers }, body: JSON.stringify(data ?? {}) }),
  upload: (path, formData, opts) => request(path, { ...opts, method: 'POST', body: formData }),
};

export default api;
