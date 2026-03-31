package com.evcharging.controller;

import com.evcharging.dto.response.LoyaltyAccountResponse;
import com.evcharging.dto.response.LoyaltyTransactionResponse;
import com.evcharging.entity.User;
import com.evcharging.service.LoyaltyService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/loyalty")
@RequiredArgsConstructor
public class LoyaltyController {
    private final LoyaltyService loyaltyService;

    @GetMapping
    public ResponseEntity<LoyaltyAccountResponse> getAccount(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(loyaltyService.getAccount(user));
    }

    @GetMapping("/transactions")
    public ResponseEntity<Page<LoyaltyTransactionResponse>> getTransactions(@AuthenticationPrincipal User user, @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(loyaltyService.getTransactions(user, pageable));
    }

    @PostMapping("/redeem")
    public ResponseEntity<Map<String, Integer>> redeem(@RequestParam int points, @AuthenticationPrincipal User user) {
        int remaining = loyaltyService.redeemPoints(user, points);
        return ResponseEntity.ok(Map.of("remainingPoints", remaining));
    }
}
