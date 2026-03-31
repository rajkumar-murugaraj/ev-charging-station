import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sessionsApi } from '../api/sessions';
import { StartSessionRequest } from '../types/session';

export function useActiveSessions() {
  return useQuery({
    queryKey: ['sessions', 'active'],
    queryFn: () => sessionsApi.getActive().then(r => r.data),
    refetchInterval: 10000,
  });
}

export function useStartSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: StartSessionRequest) => sessionsApi.start(data).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['sessions'] }); },
  });
}

export function useStopSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => sessionsApi.stop(id).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['sessions'] }); },
  });
}

export function useSessionByBooking(bookingId: number) {
  return useQuery({
    queryKey: ['sessions', 'booking', bookingId],
    queryFn: () => sessionsApi.getByBooking(bookingId).then(r => r.data),
    enabled: bookingId > 0,
  });
}
