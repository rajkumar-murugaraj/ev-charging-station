import client from './client';
import { AdminUserResponse, AdminUserUpdateRequest, AdminStatsResponse } from '../types/admin';
import { AuditLogResponse } from '../types/audit';
import { Page } from '../types';

export const adminApi = {
  getUsers: (page = 0, size = 20, search?: string) => client.get<Page<AdminUserResponse>>('/api/admin/users', { params: { page, size, search } }),
  updateUser: (id: number, data: AdminUserUpdateRequest) => client.put<AdminUserResponse>(`/api/admin/users/${id}`, data),
  getStats: () => client.get<AdminStatsResponse>('/api/admin/stats'),
  getAuditLogs: (page = 0, size = 50) => client.get<Page<AuditLogResponse>>('/api/admin/audit-logs', { params: { page, size } }),
  getAuditLogsByUser: (userId: number, page = 0, size = 50) => client.get<Page<AuditLogResponse>>(`/api/admin/audit-logs/user/${userId}`, { params: { page, size } }),
};
