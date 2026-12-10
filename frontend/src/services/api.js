import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hercycle_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !window.location.pathname.startsWith('/login')) {
      localStorage.removeItem('hercycle_token');
      localStorage.removeItem('hercycle_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  googleLogin: (idToken) => api.post('/auth/google', { idToken }),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  logout: () => api.post('/auth/logout'),
};

export const userApi = {
  getProfile: () => api.get('/users/me'),
  updateProfile: (data) => api.put('/users/me', data),
  changePassword: (data) => api.put('/users/me/password', data),
  getActivityLogs: (page = 0, size = 15) => api.get('/users/me/activity-logs', { params: { page, size } }),
};

export const periodApi = {
  list: (page = 0, size = 20) => api.get('/periods', { params: { page, size } }),
  get: (id) => api.get(`/periods/${id}`),
  create: (data) => api.post('/periods', data),
  update: (id, data) => api.put(`/periods/${id}`, data),
  remove: (id) => api.delete(`/periods/${id}`),
  overridePredictedDate: (id, manualPredictedNextStartDate) =>
    api.patch(`/periods/${id}/predicted-date`, { manualPredictedNextStartDate }),
  getPrediction: () => api.get('/periods/prediction'),
};

export const symptomApi = {
  list: (page = 0, size = 20) => api.get('/symptoms', { params: { page, size } }),
  byDate: (date) => api.get('/symptoms/by-date', { params: { date } }),
  create: (data) => api.post('/symptoms', data),
  update: (id, data) => api.put(`/symptoms/${id}`, data),
  remove: (id) => api.delete(`/symptoms/${id}`),
};

export const searchApi = {
  records: (params) => api.get('/search/records', { params }),
  compareMonths: (params) => api.get('/search/compare-months', { params }),
};

export const analyticsApi = {
  monthly: (year, month) => api.get('/analytics/monthly', { params: { year, month } }),
  yearly: (year) => api.get('/analytics/yearly', { params: { year } }),
};

export const calendarApi = {
  getMonth: (year, month) => api.get('/calendar', { params: { year, month } }),
  getDay: (date) => api.get('/calendar/day', { params: { date } }),
};

export const dashboardApi = {
  get: () => api.get('/dashboard'),
};

export const aiApi = {
  chat: (data) => api.post('/ai/chat', data),
};

export default api;
