import api from './api';

// Notification APIs.
const notificationService = {
  getNotifications: async () => (await api.get('/notifications')).data,
  markAsRead: async (id) => (await api.put(`/notifications/${id}/read`)).data,
  markAllAsRead: async () => (await api.put('/notifications/read-all')).data,
  deleteNotification: async (id) => (await api.delete(`/notifications/${id}`)).data
};

export default notificationService;
