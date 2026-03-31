package com.evcharging.dto.response;

import com.evcharging.entity.LoyaltyTransactionType;
import lombok.*;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class LoyaltyTransactionResponse {
    private Long id;
    private Integer points;
    private LoyaltyTransactionType type;
    private String description;
    private Long referenceId;
    private LocalDateTime createdAt;
}
