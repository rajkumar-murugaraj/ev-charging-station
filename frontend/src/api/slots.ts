import client from './client';
import { SlotRequest, SlotResponse } from '../types';

export const slotsApi = {
  getByStation: (stationId: number) =>
    client.get<SlotResponse[]>(`/api/stations/${stationId}/slots`),
  create: (stationId: number, data: SlotRequest) =>
    client.post<SlotResponse>(`/api/stations/${stationId}/slots`, data),
  update: (stationId: number, slotId: number, data: SlotRequest) =>
    client.put<SlotResponse>(`/api/stations/${stationId}/slots/${slotId}`, data),
  delete: (stationId: number, slotId: number) =>
    client.delete(`/api/stations/${stationId}/slots/${slotId}`),
};
