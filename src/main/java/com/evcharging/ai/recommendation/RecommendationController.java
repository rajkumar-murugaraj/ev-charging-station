package com.evcharging.ai.recommendation;

import com.evcharging.dto.response.RecommendationResponse;
import com.evcharging.entity.User;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai/recommendations")
@RequiredArgsConstructor
@Tag(name = "AI - Recommendations", description = "AI-powered station recommendations")
public class RecommendationController {

    private final RecommendationService recommendationService;

    @GetMapping
    @PreAuthorize("hasAnyRole('USER', 'STATION_OWNER', 'ADMIN')")
    @Operation(summary = "Get personalized station recommendations",
               description = "Returns AI-powered station recommendations based on booking history, preferences, and location")
    public ResponseEntity<RecommendationResponse> getRecommendations(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) Double latitude,
            @RequestParam(required = false) Double longitude) {
        return ResponseEntity.ok(recommendationService.getRecommendations(user, latitude, longitude));
    }
}
