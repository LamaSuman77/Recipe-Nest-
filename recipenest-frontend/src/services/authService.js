import api from './api';

// Authentication request methods.
const authService = {
  register: async (payload) => (await api.post('/auth/register', payload)).data,
  login: async (payload) => (await api.post('/auth/login', payload)).data,
  getProfile: async () => (await api.get('/auth/profile')).data,
  updateProfile: async (payload) => (await api.put('/auth/profile', payload)).data,
  getChefProfile: async (id) => (await api.get(`/auth/chef/${id}`)).data
};

export default authService;
