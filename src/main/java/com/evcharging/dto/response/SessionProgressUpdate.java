package com.evcharging.dto.response;

import com.evcharging.entity.SessionStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SessionProgressUpdate {
    private Long id;
    private Double currentBatteryPercent;
    private Double targetBatteryPercent;
    private Double energyDeliveredKwh;
    private BigDecimal costAccumulated;
    private Double estimatedMinutesRemaining;
    private SessionStatus status;
}
