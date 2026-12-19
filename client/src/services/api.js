import axios from 'axios';
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({ baseURL: API_URL });
export const adminApi = axios.create({ baseURL: API_URL });

api.interceptors.request.use((c) => { const t = localStorage.getItem('cd_token'); if (t) c.headers.Authorization = `Bearer ${t}`; return c; });
adminApi.interceptors.request.use((c) => { const t = localStorage.getItem('cd_admin_token'); if (t) c.headers.Authorization = `Bearer ${t}`; return c; });

api.interceptors.response.use((r) => r, (e) => {
  if (e.response?.status === 401 && localStorage.getItem('cd_token')) { localStorage.removeItem('cd_token'); window.location.href = '/login'; }
  return Promise.reject(e);
});
adminApi.interceptors.response.use((r) => r, (e) => {
  if (e.response?.status === 401 && localStorage.getItem('cd_admin_token')) { localStorage.removeItem('cd_admin_token'); window.location.href = '/admin/login'; }
  return Promise.reject(e);
});

export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong';
