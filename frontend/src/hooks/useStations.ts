import { useQuery } from '@tanstack/react-query';
import { stationsApi } from '../api/stations';

export function useStations(page = 0, size = 10) {
  return useQuery({
    queryKey: ['stations', page, size],
    queryFn: () => stationsApi.getAll(page, size).then(r => r.data),
  });
}

export function useStation(id: number) {
  return useQuery({
    queryKey: ['station', id],
    queryFn: () => stationsApi.getById(id).then(r => r.data),
    enabled: !!id,
  });
}

export function useNearbyStations(lat?: number, lng?: number, radius = 10) {
  return useQuery({
    queryKey: ['stations', 'nearby', lat, lng, radius],
    queryFn: () => stationsApi.nearby(lat!, lng!, radius).then(r => r.data),
    enabled: lat !== undefined && lng !== undefined,
  });
}

export function useSearchStations(keyword: string, page = 0, size = 10) {
  return useQuery({
    queryKey: ['stations', 'search', keyword, page, size],
    queryFn: () => stationsApi.search(keyword, page, size).then(r => r.data),
    enabled: keyword.length > 0,
  });
}
