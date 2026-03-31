import client from './client';
import { FavoriteResponse, FavoriteToggleResult } from '../types/favorite';
import { Page } from '../types';

export const favoritesApi = {
  toggle: (stationId: number) => client.post<FavoriteToggleResult>(`/api/favorites/${stationId}`),
  setNotify: (stationId: number, enabled: boolean) => client.put<FavoriteResponse>(`/api/favorites/${stationId}/notify`, null, { params: { enabled } }),
  getAll: (page = 0, size = 20) => client.get<Page<FavoriteResponse>>('/api/favorites', { params: { page, size } }),
  check: (stationId: number) => client.get<{ favorited: boolean }>(`/api/favorites/${stationId}/check`),
};
