import api from './api';

// Recipe API methods used by public and dashboard pages.
const recipeService = {
  getRecipes: async (params) => (await api.get('/recipes', { params })).data,
  getRecipeById: async (id) => (await api.get(`/recipes/${id}`)).data,
  createRecipe: async (payload) => (await api.post('/recipes', payload)).data,
  updateRecipe: async (id, payload) => (await api.put(`/recipes/${id}`, payload)).data,
  deleteRecipe: async (id) => (await api.delete(`/recipes/${id}`)).data,
  addReview: async (id, payload) => (await api.post(`/recipes/${id}/reviews`, payload)).data,
  toggleBookmark: async (id) => (await api.put(`/recipes/${id}/bookmark`)).data,
  getBookmarks: async () => (await api.get('/recipes/bookmarks')).data,
  getMyRecipes: async () => (await api.get('/recipes/my-recipes')).data,
  getDrafts: async () => (await api.get('/recipes/drafts')).data,
  autoSaveRecipe: async (id, payload) => (await api.put(`/recipes/${id}/autosave`, payload)).data
};

export default recipeService;
