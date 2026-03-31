import client from './client';
import { BookingRequest, BookingResponse, Page } from '../types';

export const bookingsApi = {
  create: (data: BookingRequest) =>
    client.post<BookingResponse>('/api/bookings', data),
  getMyBookings: (page = 0, size = 10) =>
    client.get<Page<BookingResponse>>('/api/bookings', { params: { page, size } }),
  getById: (id: number) =>
    client.get<BookingResponse>(`/api/bookings/${id}`),
  cancel: (id: number) =>
    client.put<BookingResponse>(`/api/bookings/${id}/cancel`),
  complete: (id: number) =>
    client.put<BookingResponse>(`/api/bookings/${id}/complete`),
  getStationBookings: (stationId: number, page = 0, size = 10) =>
    client.get<Page<BookingResponse>>(`/api/bookings/station/${stationId}`, { params: { page, size } }),
};
