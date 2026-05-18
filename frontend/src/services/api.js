/**
 * API Service - Axios instance with interceptors
 */

import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - attach JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor - handle token refresh and errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem('refresh_token');

      if (refreshToken) {
        try {
          const { data } = await axios.post(`${API_URL}/auth/refresh`, { refresh_token: refreshToken });
          localStorage.setItem('access_token', data.tokens.access);
          localStorage.setItem('refresh_token', data.tokens.refresh);
          original.headers.Authorization = `Bearer ${data.tokens.access}`;
          return api(original);
        } catch {
          localStorage.clear();
          window.location.href = '/login';
        }
      } else {
        localStorage.clear();
        window.location.href = '/login';
      }
    }

    const message = error.response?.data?.error || 'Something went wrong';
    if (error.response?.status !== 401) toast.error(message);

    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  me: () => api.get('/auth/me'),
  refreshToken: (refresh_token) => api.post('/auth/refresh', { refresh_token }),
};

// Organizations
export const orgAPI = {
  create: (data) => api.post('/organizations', data),
  list: () => api.get('/organizations'),
  get: (id) => api.get(`/organizations/${id}`),
  update: (id, data) => api.put(`/organizations/${id}`, data),
  join: (join_code) => api.post('/organizations/join', { join_code }),
  getMembers: (orgId, params) => api.get(`/organizations/${orgId}/members`, { params }),
  removeMember: (orgId, userId) => api.delete(`/organizations/${orgId}/members/${userId}`),
};

// Departments
export const deptAPI = {
  create: (data) => api.post('/departments', data),
  getByOrg: (orgId) => api.get(`/departments/org/${orgId}`),
  update: (id, data) => api.put(`/departments/${id}`, data),
  delete: (id) => api.delete(`/departments/${id}`),
  assign: (deptId, data) => api.post(`/departments/${deptId}/assign`, data),
};

// Attendance
export const attendanceAPI = {
  checkIn: (data) => api.post('/attendance/check-in', data),
  checkOut: (data) => api.post('/attendance/check-out', data),
  list: (params) => api.get('/attendance', { params }),
  markManual: (data) => api.post('/attendance/manual', data),
  getToday: (orgId) => api.get(`/attendance/today/${orgId}`),
};

// QR
export const qrAPI = {
  generate: (data) => api.post('/qr/generate', data),
  scan: (data) => api.post('/qr/scan', data),
  getSessions: (orgId) => api.get(`/qr/sessions/${orgId}`),
  deactivate: (id) => api.delete(`/qr/sessions/${id}`),
};

// Dashboard
export const dashboardAPI = {
  overview: (orgId) => api.get(`/dashboard/overview/${orgId}`),
  personal: (params) => api.get('/dashboard/personal', { params }),
  topAttendees: (orgId, params) => api.get(`/dashboard/top-attendance/${orgId}`, { params }),
};

// Reports
export const reportAPI = {
  exportPDF: (params) => api.get('/reports/export/pdf', { params, responseType: 'blob' }),
  exportExcel: (params) => api.get('/reports/export/excel', { params, responseType: 'blob' }),
  summary: (orgId, params) => api.get(`/reports/summary/${orgId}`, { params }),
};

// Notifications
export const notificationAPI = {
  list: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  unreadCount: () => api.get('/notifications/unread-count'),
};

// Users
export const userAPI = {
  profile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  changePassword: (data) => api.put('/users/change-password', data),
};

export default api;
