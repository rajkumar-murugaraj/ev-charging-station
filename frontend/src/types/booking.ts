export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}

export interface BookingRequest {
  stationId: number;
  slotId: number;
  startTime: string;
  endTime: string;
}

export interface BookingResponse {
  id: number;
  userId: number;
  userName: string;
  stationId: number;
  stationName: string;
  slotId: number;
  slotNumber: string;
  startTime: string;
  endTime: string;
  totalAmount: number;
  status: BookingStatus;
  createdAt: string;
}
