import { ChargerType } from './slot';

export interface ChatRequest {
  message: string;
  latitude?: number;
  longitude?: number;
}

export interface ChatResponse {
  message: string;
  sessionId: string;
  timestamp: string;
}

export interface RecommendationResponse {
  recommendations: StationRecommendation[];
  aiInsight: string;
}

export interface StationRecommendation {
  stationId: number;
  stationName: string;
  address: string;
  latitude: number;
  longitude: number;
  averageRating: number;
  availableSlots: number;
  score: number;
  reason: string;
}

export interface DemandForecastResponse {
  stationId: number;
  stationName: string;
  overallDemandLevel: string;
  averageOccupancyRate: number;
  hourlyForecast: HourlyDemand[];
  dayOfWeekDemand: Record<string, number>;
  aiInsight: string;
}

export interface HourlyDemand {
  hour: number;
  demandScore: number;
  demandLevel: string;
  averageBookings: number;
}

export interface PricingInsightResponse {
  stationId: number;
  stationName: string;
  currentDemandLevel: string;
  slotPrices: SlotPricing[];
}

export interface SlotPricing {
  slotId: number;
  slotNumber: string;
  chargerType: ChargerType;
  basePrice: number;
  dynamicPrice: number;
  multiplier: number;
  pricingReason: string;
}

export interface RoutePlanRequest {
  startLatitude: number;
  startLongitude: number;
  endLatitude: number;
  endLongitude: number;
  currentBatteryPercent?: number;
  batteryCapacityKwh?: number;
  consumptionPerKm?: number;
  preferredChargerType?: ChargerType;
  maxDetourKm?: number;
}

export interface RoutePlanResponse {
  totalDistanceKm: number;
  estimatedTravelTimeMinutes: number;
  chargingStops: number;
  estimatedChargingCost: number;
  estimatedChargingTimeMinutes: number;
  stops: RouteStop[];
  aiTip: string;
}

export interface RouteStop {
  stopNumber: number;
  type: string;
  stationId: number;
  stationName: string;
  address: string;
  latitude: number;
  longitude: number;
  distanceFromPreviousKm: number;
  estimatedBatteryOnArrival: number;
  estimatedBatteryOnDeparture: number;
  chargerType: ChargerType;
  pricePerHour: number;
  estimatedChargeTimeMinutes: number;
  demandLevel: string;
}

export interface BatteryHealthRequest {
  vehicleModel: string;
  currentBatteryPercent?: number;
  batteryCapacityKwh?: number;
  currentTemperatureCelsius?: number;
  chargingFrequency?: string;
  averageDailyKm?: number;
  vehicleAgeMonths?: number;
}

export interface BatteryHealthResponse {
  vehicleModel: string;
  estimatedBatteryHealth: number;
  healthStatus: string;
  optimalChargeRange: string;
  recommendedChargerType: string;
  tips: string[];
  aiAnalysis: string;
  chargingPattern: ChargingPattern;
}

export interface ChargingPattern {
  totalCharges: number;
  mostUsedChargerType: string;
  averageChargeAmount: number;
  chargingHabit: string;
}

export interface StationAnalyticsResponse {
  stationId: number;
  stationName: string;
  period: string;
  totalRevenue: number;
  averageRevenuePerBooking: number;
  revenueByDay: Record<string, number>;
  totalBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  completionRate: number;
  averageUtilizationRate: number;
  hourlyUtilization: HourlyUtilization[];
  peakHour: string;
  slowestHour: string;
  totalSlots: number;
  bookingsByChargerType: Record<string, number>;
  averageRating: number;
  totalReviews: number;
  aiGrowthInsight: string;
}

export interface HourlyUtilization {
  hour: number;
  utilizationRate: number;
  bookingCount: number;
}
