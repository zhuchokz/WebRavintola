const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

const apiUrl = (path) => `${API_BASE_URL}${path}`;

const apiFetch = (path, options = {}) => {
  const headers = new Headers(options.headers);
  const token = localStorage.getItem('token');

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  return fetch(apiUrl(path), {...options, headers});
};

export {apiFetch, apiUrl};
