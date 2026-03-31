import client from './client';
import { VehicleRequest, VehicleResponse } from '../types/vehicle';

export const vehiclesApi = {
  getAll: () => client.get<VehicleResponse[]>('/api/vehicles'),
  create: (data: VehicleRequest) => client.post<VehicleResponse>('/api/vehicles', data),
  update: (id: number, data: VehicleRequest) => client.put<VehicleResponse>(`/api/vehicles/${id}`, data),
  delete: (id: number) => client.delete(`/api/vehicles/${id}`),
};
