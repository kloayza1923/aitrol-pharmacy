import axios from 'axios';

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: { Accept: 'application/json' },
  timeout: 15000,
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('aitrol-pharmacy-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use((response) => response, (error) => {
  if (error.response?.status === 401 && !window.location.pathname.startsWith('/sso/callback')) {
    localStorage.removeItem('aitrol-pharmacy-token');
    localStorage.removeItem('aitrol-pharmacy-user');
    window.location.assign('/');
  }
  return Promise.reject(error);
});

export default http;
