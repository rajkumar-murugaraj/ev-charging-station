import { SlotResponse } from './slot';

export interface StationRequest {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  amenities?: string;
  openingTime?: string;
  closingTime?: string;
}

export interface StationResponse {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  amenities: string;
  openingTime: string;
  closingTime: string;
  averageRating: number;
  totalReviews: number;
  ownerId: number;
  ownerName: string;
  totalSlots: number;
  availableSlots: number;
  slots: SlotResponse[];
  createdAt: string;
}
