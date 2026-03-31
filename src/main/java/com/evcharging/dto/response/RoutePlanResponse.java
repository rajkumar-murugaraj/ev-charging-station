package com.evcharging.dto.response;

import com.evcharging.entity.ChargerType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoutePlanResponse {

    private Double totalDistanceKm;
    private Double estimatedTravelTimeMinutes;
    private Integer chargingStops;
    private BigDecimal estimatedChargingCost;
    private Double estimatedChargingTimeMinutes;
    private List<RouteStop> stops;
    private String aiTip;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RouteStop {
        private Integer stopNumber;
        private String type;
        private Long stationId;
        private String stationName;
        private String address;
        private Double latitude;
        private Double longitude;
        private Double distanceFromPreviousKm;
        private Double estimatedBatteryOnArrival;
        private Double estimatedBatteryOnDeparture;
        private ChargerType chargerType;
        private BigDecimal pricePerHour;
        private Double estimatedChargeTimeMinutes;
        private String demandLevel;
    }
}
