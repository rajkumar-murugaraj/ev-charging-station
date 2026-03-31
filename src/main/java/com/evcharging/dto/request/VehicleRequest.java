package com.evcharging.dto.request;

import com.evcharging.entity.ChargerType;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class VehicleRequest {
    @NotBlank(message = "Vehicle model is required")
    private String model;
    private Double batteryCapacityKwh;
    private ChargerType connectorType;
    private Double consumptionPerKm;
    private String licensePlate;
    private Boolean isDefault;
}
