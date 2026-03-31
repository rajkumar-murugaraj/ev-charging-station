import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../api/admin';
import { AdminUserUpdateRequest } from '../types/admin';

export function useAdminUsers(page = 0, size = 20, search?: string) {
  return useQuery({
    queryKey: ['admin', 'users', page, search],
    queryFn: () => adminApi.getUsers(page, size, search).then(r => r.data),
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: AdminUserUpdateRequest }) => adminApi.updateUser(id, data).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'users'] }); },
  });
}

export function useAdminStats() {
  return useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => adminApi.getStats().then(r => r.data),
  });
}

export function useAuditLogs(page = 0) {
  return useQuery({
    queryKey: ['admin', 'audit', page],
    queryFn: () => adminApi.getAuditLogs(page).then(r => r.data),
  });
}
