package com.evcharging.dto.request;

import com.evcharging.entity.ChargerType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoutePlanRequest {

    @NotNull(message = "Start latitude is required")
    @Min(-90) @Max(90)
    private Double startLatitude;

    @NotNull(message = "Start longitude is required")
    @Min(-180) @Max(180)
    private Double startLongitude;

    @NotNull(message = "End latitude is required")
    @Min(-90) @Max(90)
    private Double endLatitude;

    @NotNull(message = "End longitude is required")
    @Min(-180) @Max(180)
    private Double endLongitude;

    @Builder.Default
    private Double currentBatteryPercent = 80.0;

    @Builder.Default
    private Double batteryCapacityKwh = 60.0;

    @Builder.Default
    private Double consumptionPerKm = 0.18;

    private ChargerType preferredChargerType;

    @Builder.Default
    private Double maxDetourKm = 15.0;
}
