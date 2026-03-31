export interface ReviewRequest {
  rating: number;
  comment?: string;
}

export interface ReviewResponse {
  id: number;
  userId: number;
  userName: string;
  stationId: number;
  rating: number;
  comment: string;
  createdAt: string;
}
