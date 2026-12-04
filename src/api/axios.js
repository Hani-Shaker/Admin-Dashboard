import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

// Request interceptor: attach the token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor: log the user out on 401
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const isLoginCall = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !isLoginCall) {
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login') window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (err) => {
  const data = err?.response?.data;

  // Validation errors returned as an array
  const list = Array.isArray(data?.errors)
    ? data.errors.map((e) => (typeof e === 'string' ? e : e?.msg || e?.message)).filter(Boolean)
    : [];
  if (list.length) return list.join(' | ');

  if (data?.message || data?.error) return data.message || data.error;
  if (err?.request && !err?.response) return 'Cannot reach the server. Check your connection and VITE_API_URL.';
  return err?.message || 'Something went wrong. Please try again.';
};

export default api;
