import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data),
  changePassword: (data) => API.put('/auth/change-password', data),
};

// Upload
export const uploadAPI = {
  image: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return API.post('/upload', formData);
  },
};

// Diaries
export const diaryAPI = {
  getPublic: (params) => API.get('/diaries', { params }),
  getMy: (params) => API.get('/diaries/my', { params }),
  getOne: (id) => API.get(`/diaries/${id}`),
  create: (data) => API.post('/diaries', data),
  update: (id, data) => API.put(`/diaries/${id}`, data),
  delete: (id) => API.delete(`/diaries/${id}`),
  togglePublic: (id) => API.patch(`/diaries/${id}/toggle-public`),
  addComment: (id, data) => API.post(`/diaries/${id}/comments`, data),
  deleteComment: (id, commentId) => API.delete(`/diaries/${id}/comments/${commentId}`),
  likeComment: (id, commentId) => API.post(`/diaries/${id}/comments/${commentId}/like`),
  addReply: (id, commentId, data) => API.post(`/diaries/${id}/comments/${commentId}/replies`, data),
  deleteReply: (id, commentId, replyId) => API.delete(`/diaries/${id}/comments/${commentId}/replies/${replyId}`),
};

export default API;