import api from './api';

// Membership request APIs.
const membershipService = {
  submitRequest: async (data) => (await api.post('/membership/request', data)).data,
  getMyRequest: async () => (await api.get('/membership/my-request')).data,
  getAllRequests: async () => (await api.get('/membership/requests')).data,
  approveRequest: async (id) => (await api.put(`/membership/requests/${id}/approve`)).data,
  rejectRequest: async (id, reason = '') => (await api.put(`/membership/requests/${id}/reject`, { reason })).data
};

export default membershipService;
