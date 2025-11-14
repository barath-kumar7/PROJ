import axios from 'axios';
import { toast } from 'react-toastify';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle unauthorized errors
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }

    // Handle server errors
    if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.');
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  getCurrentUser: () => api.get('/auth/me'),
  verifyOTP: (otp) => api.post('/auth/verify-otp', { otp }),
  resendOTP: () => api.post('/auth/resend-otp'),
};

// Biometric API
export const biometricAPI = {
  uploadIdDocument: (formData) => {
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    };
    return api.post('/biometric/upload-id', formData, config);
  },
  uploadSelfie: (formData) => {
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    };
    return api.post('/biometric/upload-selfie', formData, config);
  },
  verifyMatch: () => api.post('/biometric/verify-match'),
  getStatus: () => api.get('/biometric/status'),
};

// Registration API
export const registrationAPI = {
  submitApplication: (applicationData) => api.post('/registration/application', applicationData),
  getApplications: (params) => api.get('/registration/applications', { params }),
  getApplication: (id) => api.get(`/registration/application/${id}`),
  updateApplication: (id, data) => api.put(`/registration/application/${id}`, data),
  withdrawApplication: (id) => api.delete(`/registration/application/${id}`),
};

// User API
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  changePassword: (data) => api.put('/users/change-password', data),
  getAuditTrail: (params) => api.get('/users/audit-trail', { params }),
  deleteAccount: (data) => api.delete('/users/account', { data }),
};

// Health check API
export const healthAPI = {
  check: () => api.get('/health'),
};

// Utility function to handle API responses
export const handleAPIResponse = (response, successMessage = null) => {
  if (response.data.success) {
    if (successMessage) {
      toast.success(successMessage);
    }
    return response.data.data;
  } else {
    toast.error(response.data.error || 'Operation failed');
    throw new Error(response.data.error || 'Operation failed');
  }
};

// Utility function to handle API errors
export const handleAPIError = (error) => {
  const errorMessage = error.response?.data?.error || error.message || 'An error occurred';
  toast.error(errorMessage);
  throw new Error(errorMessage);
};

export default api;