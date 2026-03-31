export enum ChargerType {
  AC_SLOW = 'AC_SLOW',
  AC_FAST = 'AC_FAST',
  DC_FAST = 'DC_FAST',
}

export enum SlotStatus {
  AVAILABLE = 'AVAILABLE',
  OCCUPIED = 'OCCUPIED',
  MAINTENANCE = 'MAINTENANCE',
}

export interface SlotRequest {
  slotNumber: string;
  chargerType: ChargerType;
  pricePerHour: number;
  status?: SlotStatus;
}

export interface SlotResponse {
  id: number;
  slotNumber: string;
  chargerType: ChargerType;
  pricePerHour: number;
  status: SlotStatus;
  stationId: number;
}
