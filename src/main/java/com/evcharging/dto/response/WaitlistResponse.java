package com.evcharging.dto.response;

import com.evcharging.entity.ChargerType;
import com.evcharging.entity.WaitlistStatus;
import lombok.*;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class WaitlistResponse {
    private Long id;
    private Long stationId;
    private String stationName;
    private ChargerType chargerType;
    private WaitlistStatus status;
    private Integer position;
    private LocalDateTime createdAt;
}
