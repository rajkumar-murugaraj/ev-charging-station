package com.evcharging.dto.response;

import com.evcharging.entity.ReferralStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReferralResponse {
    private Long id;
    private String referralCode;
    private Integer bonusPoints;
    private ReferralStatus status;
    private String refereeName;
    private LocalDateTime createdAt;
}
