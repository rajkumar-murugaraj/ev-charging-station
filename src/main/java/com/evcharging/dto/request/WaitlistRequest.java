package com.evcharging.dto.request;

import com.evcharging.entity.ChargerType;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class WaitlistRequest {
    @NotNull(message = "Station ID is required")
    private Long stationId;
    private ChargerType chargerType;
}
