import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingsApi } from '../api/bookings';
import { BookingRequest } from '../types';
import toast from 'react-hot-toast';

export function useMyBookings(page = 0, size = 10) {
  return useQuery({
    queryKey: ['bookings', 'my', page, size],
    queryFn: () => bookingsApi.getMyBookings(page, size).then(r => r.data),
  });
}

export function useBooking(id: number) {
  return useQuery({
    queryKey: ['booking', id],
    queryFn: () => bookingsApi.getById(id).then(r => r.data),
    enabled: !!id,
  });
}

export function useStationBookings(stationId: number, page = 0, size = 10) {
  return useQuery({
    queryKey: ['bookings', 'station', stationId, page, size],
    queryFn: () => bookingsApi.getStationBookings(stationId, page, size).then(r => r.data),
    enabled: !!stationId,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: BookingRequest) => bookingsApi.create(data).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['station'] });
      toast.success('Booking created successfully!');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to create booking');
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => bookingsApi.cancel(id).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['booking'] });
      toast.success('Booking cancelled');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to cancel booking');
    },
  });
}

export function useCompleteBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => bookingsApi.complete(id).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      toast.success('Booking completed');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to complete booking');
    },
  });
}
