import client from './client';
import { ReviewRequest, ReviewResponse, Page } from '../types';

export const reviewsApi = {
  getByStation: (stationId: number, page = 0, size = 10) =>
    client.get<Page<ReviewResponse>>(`/api/stations/${stationId}/reviews`, { params: { page, size } }),
  create: (stationId: number, data: ReviewRequest) =>
    client.post<ReviewResponse>(`/api/stations/${stationId}/reviews`, data),
  update: (stationId: number, reviewId: number, data: ReviewRequest) =>
    client.put<ReviewResponse>(`/api/stations/${stationId}/reviews/${reviewId}`, data),
  delete: (stationId: number, reviewId: number) =>
    client.delete(`/api/stations/${stationId}/reviews/${reviewId}`),
};
