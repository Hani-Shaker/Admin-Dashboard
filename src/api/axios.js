import axios from 'axios';

export const ADMIN_ONLY_MESSAGE = 'This action is for admins only.';

let sessionRole = null;
export const setSessionRole = (role) => {
  sessionRole = role || null;
};
const isNonAdmin = () => sessionRole !== null && sessionRole !== 'admin';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

const WRITE_METHODS = ['post', 'put', 'patch', 'delete'];

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;

  const method = (config.method || 'get').toLowerCase();
  const isAuthCall = config.url?.includes('/auth/');
  if (isNonAdmin() && WRITE_METHODS.includes(method) && !isAuthCall) {
    return Promise.reject(Object.assign(new Error(ADMIN_ONLY_MESSAGE), { isAdminOnly: true, config }));
  }
  return config;
});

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
  if (err?.isAdminOnly) return ADMIN_ONLY_MESSAGE;
  if (err?.response?.status === 403 && isNonAdmin()) return ADMIN_ONLY_MESSAGE;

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
