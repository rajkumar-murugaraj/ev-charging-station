import { ChargerType } from './slot';

export type WaitlistStatus = 'WAITING' | 'NOTIFIED' | 'EXPIRED' | 'CANCELLED';

export interface WaitlistRequest {
  stationId: number;
  chargerType?: ChargerType;
}

export interface WaitlistResponse {
  id: number;
  stationId: number;
  stationName: string;
  chargerType?: ChargerType;
  status: WaitlistStatus;
  position: number;
  createdAt: string;
}
