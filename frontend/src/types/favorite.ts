export interface FavoriteResponse {
  id: number;
  stationId: number;
  stationName: string;
  stationAddress: string;
  averageRating: number;
  availableSlots: number;
  notifyOnAvailable: boolean;
  createdAt: string;
}

export interface FavoriteToggleResult {
  favorited: boolean;
  favorite: FavoriteResponse | Record<string, never>;
}
