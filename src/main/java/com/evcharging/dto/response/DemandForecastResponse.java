package com.evcharging.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DemandForecastResponse {

    private Long stationId;
    private String stationName;
    private String overallDemandLevel;
    private Double averageOccupancyRate;
    private List<HourlyDemand> hourlyForecast;
    private Map<String, Double> dayOfWeekDemand;
    private String aiInsight;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class HourlyDemand {
        private Integer hour;
        private Double demandScore;
        private String demandLevel;
        private Double averageBookings;
    }
}
