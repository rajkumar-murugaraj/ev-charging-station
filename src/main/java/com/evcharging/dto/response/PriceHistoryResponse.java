package com.evcharging.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class PriceHistoryResponse {
    private Long slotId;
    private BigDecimal price;
    private Double multiplier;
    private String demandLevel;
    private LocalDateTime recordedAt;
}
