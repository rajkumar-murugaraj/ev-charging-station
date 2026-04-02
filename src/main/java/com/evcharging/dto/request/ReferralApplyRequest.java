package com.evcharging.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ReferralApplyRequest {
    @NotBlank(message = "Referral code is required")
    private String code;
}
