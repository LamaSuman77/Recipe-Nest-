import api from './api';

// Admin APIs for user management, analytics, and review moderation.
const adminService = {
  getUsers: async () => (await api.get('/admin/users')).data,
  deleteUser: async (id) => (await api.delete(`/admin/users/${id}`)).data,
  updateUserRole: async (id, role) => (await api.put(`/admin/users/${id}/role`, { role })).data,
  getAnalytics: async () => (await api.get('/admin/analytics')).data,
  getPendingReviews: async () => (await api.get('/admin/reviews/pending')).data,
  getPendingRecipes: async () => (await api.get('/admin/recipes/pending')).data,
  getPendingMembershipRequests: async () => (await api.get('/membership/requests')).data,
  approveMembershipRequest: async (id) => (await api.put(`/membership/requests/${id}/approve`)).data,
  rejectMembershipRequest: async (id, reason = '') => (await api.put(`/membership/requests/${id}/reject`, { reason })).data,
  moderateReview: async (recipeId, reviewId, isApproved) =>
    (await api.put(`/admin/reviews/${recipeId}/${reviewId}`, { isApproved })).data,
  moderateRecipe: async (id, isApproved, reason = '') =>
    (await api.put(`/admin/recipes/${id}/moderate`, { isApproved, reason })).data
};

export default adminService;
