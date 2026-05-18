/**
 * Mobile API Service
 */

import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = 'http://localhost:5000/api'; // Update for production

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  async (error) => {
    if (error.response?.status === 401) {
      const refresh = await SecureStore.getItemAsync('refresh_token');
      if (refresh) {
        try {
          const { data } = await axios.post(`${API_URL}/auth/refresh`, { refresh_token: refresh });
          await SecureStore.setItemAsync('access_token', data.tokens.access);
          await SecureStore.setItemAsync('refresh_token', data.tokens.refresh);
          error.config.headers.Authorization = `Bearer ${data.tokens.access}`;
          return api(error.config);
        } catch {
          await SecureStore.deleteItemAsync('access_token');
          await SecureStore.deleteItemAsync('refresh_token');
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

export const attendanceAPI = {
  checkIn: (data) => api.post('/attendance/check-in', data),
  checkOut: (data) => api.post('/attendance/check-out', data),
  list: (params) => api.get('/attendance', { params }),
  getToday: (orgId) => api.get(`/attendance/today/${orgId}`),
};

export const orgAPI = {
  list: () => api.get('/organizations'),
  join: (code) => api.post('/organizations/join', { join_code: code }),
};

export const qrAPI = {
  scan: (data) => api.post('/qr/scan', data),
};

export const dashboardAPI = {
  overview: (orgId) => api.get(`/dashboard/overview/${orgId}`),
  personal: (params) => api.get('/dashboard/personal', { params }),
};

export const notificationAPI = {
  list: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
};

export default api;
