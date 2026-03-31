package com.evcharging.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BatteryHealthResponse {

    private String vehicleModel;
    private Double estimatedBatteryHealth;
    private String healthStatus;
    private String optimalChargeRange;
    private String recommendedChargerType;
    private List<String> tips;
    private String aiAnalysis;
    private ChargingPattern chargingPattern;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ChargingPattern {
        private Integer totalCharges;
        private String mostUsedChargerType;
        private Double averageChargeAmount;
        private String chargingHabit;
    }
}
