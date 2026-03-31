import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { waitlistApi } from '../api/waitlist';
import { WaitlistRequest } from '../types/waitlist';

export function useMyWaitlist() {
  return useQuery({
    queryKey: ['waitlist'],
    queryFn: () => waitlistApi.getMyWaitlist().then(r => r.data),
  });
}

export function useJoinWaitlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: WaitlistRequest) => waitlistApi.join(data).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['waitlist'] }); },
  });
}

export function useLeaveWaitlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => waitlistApi.leave(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['waitlist'] }); },
  });
}
