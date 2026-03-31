import { ChargerType } from './slot';

export interface VehicleRequest {
  model: string;
  batteryCapacityKwh?: number;
  connectorType?: ChargerType;
  consumptionPerKm?: number;
  licensePlate?: string;
  isDefault?: boolean;
}

export interface VehicleResponse {
  id: number;
  model: string;
  batteryCapacityKwh?: number;
  connectorType?: ChargerType;
  consumptionPerKm?: number;
  licensePlate?: string;
  isDefault: boolean;
  createdAt: string;
}
