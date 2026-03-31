package com.evcharging.dto.response;

import com.evcharging.entity.LoyaltyTier;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class LoyaltyAccountResponse {
    private Long id;
    private Integer pointsBalance;
    private Integer lifetimePoints;
    private LoyaltyTier tier;
    private Integer nextTierPoints;
    private String nextTierName;
}
