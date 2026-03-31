import client from './client';
import { MaintenanceTicketRequest, MaintenanceTicketResponse, TicketStatus } from '../types/maintenance';
import { Page } from '../types';

export const maintenanceApi = {
  create: (data: MaintenanceTicketRequest) => client.post<MaintenanceTicketResponse>('/api/maintenance', data),
  getByStation: (stationId: number, page = 0, size = 20) => client.get<Page<MaintenanceTicketResponse>>(`/api/maintenance/station/${stationId}`, { params: { page, size } }),
  updateStatus: (id: number, status: TicketStatus) => client.put<MaintenanceTicketResponse>(`/api/maintenance/${id}/status`, null, { params: { status } }),
};
