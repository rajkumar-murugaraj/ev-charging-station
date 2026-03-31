import client from './client';
import { PriceHistoryResponse } from '../types/priceHistory';

export const priceHistoryApi = {
  getStationHistory: (stationId: number, days = 7) => client.get<PriceHistoryResponse[]>(`/api/price-history/station/${stationId}`, { params: { days } }),
  getSlotHistory: (slotId: number, days = 7) => client.get<PriceHistoryResponse[]>(`/api/price-history/slot/${slotId}`, { params: { days } }),
};
