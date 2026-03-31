import { useQuery, useMutation } from '@tanstack/react-query';
import { paymentsApi } from '../api/payments';
import { PaymentVerifyRequest } from '../types';
import toast from 'react-hot-toast';

export function usePayment(bookingId: number) {
  return useQuery({
    queryKey: ['payment', bookingId],
    queryFn: () => paymentsApi.getByBooking(bookingId).then(r => r.data),
    enabled: !!bookingId,
    retry: false,
  });
}

export function useCreateOrder() {
  return useMutation({
    mutationFn: (bookingId: number) => paymentsApi.createOrder({ bookingId }).then(r => r.data),
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to create payment order');
    },
  });
}

export function useVerifyPayment() {
  return useMutation({
    mutationFn: (data: PaymentVerifyRequest) => paymentsApi.verify(data).then(r => r.data),
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Payment verification failed');
    },
  });
}

export function useRefundPayment() {
  return useMutation({
    mutationFn: (bookingId: number) => paymentsApi.refund(bookingId).then(r => r.data),
    onSuccess: () => toast.success('Refund initiated'),
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Refund failed');
    },
  });
}
