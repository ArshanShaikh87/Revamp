/**
 * Environment configuration reader
 * Central source of truth for runtime / build-time environment variables.
 */
const trimSlash = (value = '') => value.replace(/\/+$/, '');

export const ENV = {
  API_BASE_URL: trimSlash(import.meta.env.VITE_API_BASE_URL || ''),
  // Quality-Process only. Leave VITE_QUALITY_API_BASE_URL empty in dev so calls go through the Vite proxy (same origin = session cookie works).
  QUALITY_API_BASE_URL: trimSlash(import.meta.env.VITE_QUALITY_API_BASE_URL ?? import.meta.env.VITE_API_BASE_URL ?? ''),
  // Path prefix of the legacy backend: '' when talking to express directly, '/bpmn' behind the reverse proxy.
  API_PREFIX: trimSlash(import.meta.env.VITE_API_PREFIX || ''),
  IS_DEV: import.meta.env.DEV,
  IS_PROD: import.meta.env.PROD,
  MODE: import.meta.env.MODE,
};

export default ENV;