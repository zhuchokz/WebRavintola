/** Backend origin from Vite env, without a trailing slash. */
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

/**
 * Build an absolute API URL from a path starting with `/api/...`.
 * @param {string} path Path such as `/api/menu`
 * @returns {string}
 */
const apiUrl = (path) => `${API_BASE_URL}${path}`;

/**
 * Fetch against the backend, attaching JWT from `localStorage` when present.
 * @param {string} path Path starting with `/api/...`
 * @param {RequestInit} [options={}] Standard `fetch` options
 * @returns {Promise<Response>}
 */
const apiFetch = (path, options = {}) => {
  const headers = new Headers(options.headers);
  const token = localStorage.getItem('token');

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  return fetch(apiUrl(path), {...options, headers});
};

export {apiFetch, apiUrl};
