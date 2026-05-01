import api from './api';

// Category APIs for public listing and admin actions.
const categoryService = {
  getCategories: async () => (await api.get('/categories')).data,
  createCategory: async (payload) => (await api.post('/categories', payload)).data,
  deleteCategory: async (id) => (await api.delete(`/categories/${id}`)).data
};

export default categoryService;
