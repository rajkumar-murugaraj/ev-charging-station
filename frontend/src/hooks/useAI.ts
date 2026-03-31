import { useQuery, useMutation } from '@tanstack/react-query';
import { aiApi } from '../api/ai';
import { ChatRequest, RoutePlanRequest, BatteryHealthRequest } from '../types';

export function useRecommendations(latitude?: number, longitude?: number) {
  return useQuery({
    queryKey: ['ai', 'recommendations', latitude, longitude],
    queryFn: () => aiApi.getRecommendations(latitude, longitude).then(r => r.data),
    enabled: latitude !== undefined && longitude !== undefined,
  });
}

export function useDemandForecast(stationId: number) {
  return useQuery({
    queryKey: ['ai', 'demand', stationId],
    queryFn: () => aiApi.getDemandForecast(stationId).then(r => r.data),
    enabled: !!stationId,
  });
}

export function usePricing(stationId: number) {
  return useQuery({
    queryKey: ['ai', 'pricing', stationId],
    queryFn: () => aiApi.getPricing(stationId).then(r => r.data),
    enabled: !!stationId,
  });
}

export function useChat() {
  return useMutation({
    mutationFn: (data: ChatRequest) => aiApi.chat(data).then(r => r.data),
  });
}

export function usePlanRoute() {
  return useMutation({
    mutationFn: (data: RoutePlanRequest) => aiApi.planRoute(data).then(r => r.data),
  });
}

export function useBatteryHealth() {
  return useMutation({
    mutationFn: (data: BatteryHealthRequest) => aiApi.analyzeBattery(data).then(r => r.data),
  });
}

export function useStationAnalytics(stationId: number, days = 30) {
  return useQuery({
    queryKey: ['ai', 'analytics', stationId, days],
    queryFn: () => aiApi.getAnalytics(stationId, days).then(r => r.data),
    enabled: !!stationId,
  });
}
