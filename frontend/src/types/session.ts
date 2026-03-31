export type SessionStatus = 'CHARGING' | 'PAUSED' | 'COMPLETED' | 'STOPPED';

export interface StartSessionRequest {
  bookingId: number;
  startBatteryPercent?: number;
  targetBatteryPercent?: number;
}

export interface ChargingSessionResponse {
  id: number;
  bookingId: number;
  slotNumber: string;
  stationName: string;
  startBatteryPercent: number;
  currentBatteryPercent: number;
  targetBatteryPercent: number;
  status: SessionStatus;
  energyDeliveredKwh: number;
  costAccumulated: number;
  startedAt: string;
  endedAt?: string;
}
