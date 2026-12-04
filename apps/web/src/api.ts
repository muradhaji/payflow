import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL;

if (!baseURL) {
  throw new Error('VITE_API_BASE_URL is not set');
}

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// The token comes from the Redux auth state (spec 008); store.ts sets the
// getter, to avoid a circular import. Removed with this file in 008/T6.
let getToken: () => string | null = () => null;
export const setTokenGetter = (getter: () => string | null) => {
  getToken = getter;
};

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
