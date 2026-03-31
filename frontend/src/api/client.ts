import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const client = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

client.interceptors.request.use((config) => {
  const stored = localStorage.getItem('ev_auth');
  if (stored) {
    try {
      const { accessToken } = JSON.parse(stored);
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
    } catch { /* ignore */ }
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const stored = localStorage.getItem('ev_auth');
      if (stored) {
        try {
          const { refreshToken } = JSON.parse(stored);
          if (refreshToken) {
            const { data } = await axios.post(`${API_URL}/api/auth/refresh`, { refreshToken });
            const auth = JSON.parse(stored);
            auth.accessToken = data.accessToken;
            auth.refreshToken = data.refreshToken;
            localStorage.setItem('ev_auth', JSON.stringify(auth));
            originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
            return client(originalRequest);
          }
        } catch {
          localStorage.removeItem('ev_auth');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default client;
