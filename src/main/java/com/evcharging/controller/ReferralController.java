package com.evcharging.controller;

import com.evcharging.dto.request.ReferralApplyRequest;
import com.evcharging.dto.response.ReferralResponse;
import com.evcharging.entity.User;
import com.evcharging.service.ReferralService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/referrals")
@RequiredArgsConstructor
public class ReferralController {

    private final ReferralService referralService;

    @GetMapping("/my")
    public ResponseEntity<ReferralResponse> getMyReferral(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(referralService.getOrCreateReferral(user));
    }

    @GetMapping("/history")
    public ResponseEntity<List<ReferralResponse>> getReferralHistory(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(referralService.getReferrals(user));
    }

    @PostMapping("/apply")
    public ResponseEntity<ReferralResponse> applyReferralCode(
            @Valid @RequestBody ReferralApplyRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(referralService.applyReferralCode(request.getCode(), user));
    }
}
