import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { slotsApi } from '../api/slots';
import { SlotRequest } from '../types';
import toast from 'react-hot-toast';

export function useSlots(stationId: number) {
  return useQuery({
    queryKey: ['slots', stationId],
    queryFn: () => slotsApi.getByStation(stationId).then(r => r.data),
    enabled: !!stationId,
  });
}

export function useCreateSlot(stationId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: SlotRequest) => slotsApi.create(stationId, data).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['slots', stationId] });
      queryClient.invalidateQueries({ queryKey: ['station', stationId] });
      toast.success('Slot created');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to create slot');
    },
  });
}

export function useUpdateSlot(stationId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ slotId, data }: { slotId: number; data: SlotRequest }) =>
      slotsApi.update(stationId, slotId, data).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['slots', stationId] });
      toast.success('Slot updated');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update slot');
    },
  });
}

export function useDeleteSlot(stationId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (slotId: number) => slotsApi.delete(stationId, slotId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['slots', stationId] });
      queryClient.invalidateQueries({ queryKey: ['station', stationId] });
      toast.success('Slot deleted');
    },
  });
}
