package com.evcharging.dto.response;

import com.evcharging.entity.SessionStatus;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ChargingSessionResponse {
    private Long id;
    private Long bookingId;
    private String slotNumber;
    private String stationName;
    private Double startBatteryPercent;
    private Double currentBatteryPercent;
    private Double targetBatteryPercent;
    private SessionStatus status;
    private Double energyDeliveredKwh;
    private BigDecimal costAccumulated;
    private LocalDateTime startedAt;
    private LocalDateTime endedAt;
}
