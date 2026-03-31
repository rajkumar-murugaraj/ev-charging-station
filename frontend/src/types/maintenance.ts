export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface MaintenanceTicketRequest {
  stationId: number;
  slotId?: number;
  title: string;
  description?: string;
  priority?: TicketPriority;
}

export interface MaintenanceTicketResponse {
  id: number;
  stationId: number;
  stationName: string;
  slotId?: number;
  slotNumber?: string;
  title: string;
  description?: string;
  status: TicketStatus;
  priority: TicketPriority;
  reportedByName: string;
  resolvedAt?: string;
  createdAt: string;
}
