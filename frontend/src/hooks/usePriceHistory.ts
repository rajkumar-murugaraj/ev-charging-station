import { useQuery } from '@tanstack/react-query';
import { priceHistoryApi } from '../api/priceHistory';

export function useStationPriceHistory(stationId: number, days = 7) {
  return useQuery({
    queryKey: ['priceHistory', 'station', stationId, days],
    queryFn: () => priceHistoryApi.getStationHistory(stationId, days).then(r => r.data),
    enabled: !!stationId,
  });
}

export function useSlotPriceHistory(slotId: number, days = 7) {
  return useQuery({
    queryKey: ['priceHistory', 'slot', slotId, days],
    queryFn: () => priceHistoryApi.getSlotHistory(slotId, days).then(r => r.data),
    enabled: !!slotId,
  });
}
