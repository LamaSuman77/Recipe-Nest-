import axios from 'axios';

// Shared axios client with token interceptor.
const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('recipeNestToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
