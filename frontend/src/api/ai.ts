import client from './client';
import {
  ChatRequest, ChatResponse, RecommendationResponse,
  DemandForecastResponse, PricingInsightResponse,
  RoutePlanRequest, RoutePlanResponse,
  BatteryHealthRequest, BatteryHealthResponse,
  StationAnalyticsResponse,
} from '../types';

export const aiApi = {
  getRecommendations: (latitude?: number, longitude?: number) =>
    client.get<RecommendationResponse>('/api/ai/recommendations', {
      params: { latitude, longitude },
    }),
  getDemandForecast: (stationId: number) =>
    client.get<DemandForecastResponse>(`/api/ai/demand/station/${stationId}`),
  getHourlyDemand: (stationId: number) =>
    client.get<DemandForecastResponse>(`/api/ai/demand/station/${stationId}/hourly`),
  getPricing: (stationId: number) =>
    client.get<PricingInsightResponse>(`/api/ai/pricing/station/${stationId}`),
  chat: (data: ChatRequest) =>
    client.post<ChatResponse>('/api/ai/chat', data),
  clearChatHistory: () =>
    client.delete('/api/ai/chat/history'),
  planRoute: (data: RoutePlanRequest) =>
    client.post<RoutePlanResponse>('/api/ai/route/plan', data),
  analyzeBattery: (data: BatteryHealthRequest) =>
    client.post<BatteryHealthResponse>('/api/ai/battery/analyze', data),
  getAnalytics: (stationId: number, days = 30) =>
    client.get<StationAnalyticsResponse>(`/api/ai/analytics/station/${stationId}`, { params: { days } }),
};
