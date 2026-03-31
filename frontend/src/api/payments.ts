import client from './client';
import { PaymentRequest, PaymentVerifyRequest, PaymentResponse } from '../types';

export const paymentsApi = {
  createOrder: (data: PaymentRequest) =>
    client.post<PaymentResponse>('/api/payments/create-order', data),
  verify: (data: PaymentVerifyRequest) =>
    client.post<PaymentResponse>('/api/payments/verify', data),
  getByBooking: (bookingId: number) =>
    client.get<PaymentResponse>(`/api/payments/booking/${bookingId}`),
  refund: (bookingId: number) =>
    client.post<PaymentResponse>(`/api/payments/booking/${bookingId}/refund`),
};
