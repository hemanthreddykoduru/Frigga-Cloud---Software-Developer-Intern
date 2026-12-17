import axios from 'axios';

const TOKEN_KEY = 'bugtrail_token';

const client = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Normalise server errors: { error: { message, details } } -> Error(message)
client.interceptors.response.use(
  (res) => res,
  (err) => {
    const apiError = err.response?.data?.error;
    const e = new Error(apiError?.message || err.message);
    e.status = err.response?.status;
    e.details = apiError?.details;
    return Promise.reject(e);
  }
);

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export default client;
