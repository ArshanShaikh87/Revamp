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
    : `${ENV.API_BASE_URL}${ENV.API_PREFIX}${path.startsWith('/') ? path : `/${path}`}`;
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

const toUrlEncoded = (obj = {}) => {
  const p = new URLSearchParams();
  Object.entries(obj).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    p.append(k, typeof v === 'object' ? JSON.stringify(v) : v);
  });
  return p.toString();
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
