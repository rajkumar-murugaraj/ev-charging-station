import client from './client';
import { StartSessionRequest, ChargingSessionResponse } from '../types/session';

export const sessionsApi = {
  start: (data: StartSessionRequest) => client.post<ChargingSessionResponse>('/api/sessions', data),
  stop: (id: number) => client.put<ChargingSessionResponse>(`/api/sessions/${id}/stop`),
  getActive: () => client.get<ChargingSessionResponse[]>('/api/sessions/active'),
  getByBooking: (bookingId: number) => client.get<ChargingSessionResponse>(`/api/sessions/booking/${bookingId}`),
};
