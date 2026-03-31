import client from './client';
import { StationRequest, StationResponse, Page } from '../types';

export const stationsApi = {
  getAll: (page = 0, size = 10) =>
    client.get<Page<StationResponse>>('/api/stations', { params: { page, size } }),
  getById: (id: number) =>
    client.get<StationResponse>(`/api/stations/${id}`),
  create: (data: StationRequest) =>
    client.post<StationResponse>('/api/stations', data),
  update: (id: number, data: StationRequest) =>
    client.put<StationResponse>(`/api/stations/${id}`, data),
  delete: (id: number) =>
    client.delete(`/api/stations/${id}`),
  nearby: (lat: number, lng: number, radius = 10) =>
    client.get<StationResponse[]>('/api/stations/nearby', { params: { lat, lng, radius } }),
  search: (keyword: string, page = 0, size = 10) =>
    client.get<Page<StationResponse>>('/api/stations/search', { params: { keyword, page, size } }),
};
