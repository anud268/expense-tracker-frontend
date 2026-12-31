import axios from 'axios';
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 20000 });
api.interceptors.request.use(c => { const t = localStorage.getItem('token'); if (t) c.headers.Authorization = `Bearer ${t}`; return c; });
api.interceptors.response.use(r => r, e => {
  if (e.response?.status === 401 && location.pathname !== '/login') { localStorage.removeItem('token'); }
  return Promise.reject(new Error(e.response?.data?.message || e.message || 'Request failed'));
});
export const download = async (path: string, filename: string) => {
  const res = await api.get(path, { responseType: 'blob' });
  const url = URL.createObjectURL(res.data); const a = document.createElement('a');
  a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
};
