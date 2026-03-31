import client from './client';

export const exportsApi = {
  myBookingsCSV: () => client.get<Blob>('/api/export/bookings/csv', { responseType: 'blob' }),
  stationBookingsCSV: (stationId: number) => client.get<Blob>(`/api/export/station/${stationId}/bookings/csv`, { responseType: 'blob' }),
  invoicePDF: (bookingId: number) => client.get<Blob>(`/api/export/booking/${bookingId}/invoice`, { responseType: 'blob' }),
};
