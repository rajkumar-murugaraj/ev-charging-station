package com.evcharging.dto.response;

import com.evcharging.entity.ChargerType;
import lombok.*;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class VehicleResponse {
    private Long id;
    private String model;
    private Double batteryCapacityKwh;
    private ChargerType connectorType;
    private Double consumptionPerKm;
    private String licensePlate;
    private Boolean isDefault;
    private LocalDateTime createdAt;
}
