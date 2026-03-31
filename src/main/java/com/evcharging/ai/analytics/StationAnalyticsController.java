package com.evcharging.ai.analytics;

import com.evcharging.dto.response.StationAnalyticsResponse;
import com.evcharging.entity.User;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai/analytics")
@RequiredArgsConstructor
@Tag(name = "AI - Station Analytics", description = "AI-powered station analytics dashboard for owners")
public class StationAnalyticsController {

    private final StationAnalyticsService analyticsService;

    @GetMapping("/station/{stationId}")
    @PreAuthorize("hasAnyRole('STATION_OWNER', 'ADMIN')")
    @Operation(summary = "Get station analytics dashboard",
               description = "Returns comprehensive analytics with revenue, utilization, booking stats, and AI growth insights")
    public ResponseEntity<StationAnalyticsResponse> getAnalytics(
            @PathVariable Long stationId,
            @RequestParam(defaultValue = "30") int days,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(analyticsService.getAnalytics(stationId, user, days));
    }
}
