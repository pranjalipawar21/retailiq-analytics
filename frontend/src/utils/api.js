import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
});

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('retailiq_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally — redirect to login
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('retailiq_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const dashboardAPI = {
  getKPIs:         (period) => api.get('/dashboard/kpis', { params: { period } }),
  getRevenueTrend: ()       => api.get('/dashboard/revenue-trend'),
  getCategories:   ()       => api.get('/dashboard/category-breakdown'),
  getTopProducts:  (limit)  => api.get('/dashboard/top-products', { params: { limit } }),
  getRegions:      ()       => api.get('/dashboard/region-breakdown'),
};

export const salesAPI = {
  getMonthly:    (year)     => api.get('/sales/monthly', { params: { year } }),
  getByCategory: (period)   => api.get('/sales/by-category', { params: { period } }),
  getHeatmap:    ()         => api.get('/sales/heatmap'),
  getGrowth:     ()         => api.get('/sales/growth'),
};

export const productsAPI = {
  getAll: (params) => api.get('/products', { params }),
  getOne: (id)     => api.get(`/products/${id}`),
};

export const customersAPI = {
  getKPIs:             ()       => api.get('/customers/kpis'),
  getSegments:         ()       => api.get('/customers/segments'),
  getAcquisitionTrend: ()       => api.get('/customers/acquisition-trend'),
  getAll:              (params) => api.get('/customers', { params }),
};

export const uploadAPI = {
  upload:     (formData) => api.post('/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteFile: (filename) => api.delete(`/upload/${filename}`),
};

export const reportsAPI = {
  exportCSV: (type) => api.get('/reports/export/csv', { params: { type }, responseType: 'blob' }),
  getSummary: ()    => api.get('/reports/summary'),
};

export const authAPI = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

export default api;
