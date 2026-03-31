import client from './client';
import { NotificationResponse, Page } from '../types';

export const notificationsApi = {
  getAll: (page = 0, size = 20) =>
    client.get<Page<NotificationResponse>>('/api/notifications', { params: { page, size } }),
  getUnread: (page = 0, size = 20) =>
    client.get<Page<NotificationResponse>>('/api/notifications/unread', { params: { page, size } }),
  getUnreadCount: () =>
    client.get<number>('/api/notifications/unread/count'),
  markRead: (id: number) =>
    client.put(`/api/notifications/${id}/read`),
  markAllRead: () =>
    client.put('/api/notifications/read-all'),
};
