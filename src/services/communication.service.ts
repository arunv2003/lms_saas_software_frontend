import { api } from './api.js';

export const communicationService = {
  getNotifications: async () => {
    const res = await api.get('/communication/notifications');
    return res.data;
  },
  markNotificationAsRead: async (id: string) => {
    const res = await api.patch(`/communication/notifications/${id}/read`);
    return res.data;
  },
  getForumPosts: async (courseId: string) => {
    const res = await api.get(`/communication/courses/${courseId}/forum`);
    return res.data;
  },
  createForumPost: async (courseId: string, payload: any) => {
    const res = await api.post(`/communication/courses/${courseId}/forum`, payload);
    return res.data;
  },
  getChatHistory: async (recipientId: string) => {
    const res = await api.get(`/communication/chat/${recipientId}`);
    return res.data;
  },
};

export default communicationService;
