package com.evcharging.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BatteryHealthRequest {

    @NotBlank(message = "Vehicle model is required")
    private String vehicleModel;

    @Min(0) @Max(100)
    private Double currentBatteryPercent;

    @Min(1) @Max(200)
    private Double batteryCapacityKwh;

    private Double currentTemperatureCelsius;

    private String chargingFrequency;

    private Double averageDailyKm;

    private Integer vehicleAgeMonths;
}
