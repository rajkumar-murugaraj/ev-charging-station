import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { favoritesApi } from '../api/favorites';

export function useMyFavorites(page = 0, size = 20) {
  return useQuery({
    queryKey: ['favorites', page, size],
    queryFn: () => favoritesApi.getAll(page, size).then(r => r.data),
  });
}

export function useToggleFavorite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (stationId: number) => favoritesApi.toggle(stationId).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['favorites'] }); },
  });
}

export function useIsFavorited(stationId: number) {
  return useQuery({
    queryKey: ['favorites', 'check', stationId],
    queryFn: () => favoritesApi.check(stationId).then(r => r.data.favorited),
    enabled: stationId > 0,
  });
}

export function useSetFavoriteNotify() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ stationId, enabled }: { stationId: number; enabled: boolean }) =>
      favoritesApi.setNotify(stationId, enabled).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['favorites'] }); },
  });
}
