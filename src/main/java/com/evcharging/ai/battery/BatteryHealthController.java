package com.evcharging.ai.battery;

import com.evcharging.dto.request.BatteryHealthRequest;
import com.evcharging.dto.response.BatteryHealthResponse;
import com.evcharging.entity.User;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai/battery")
@RequiredArgsConstructor
@Tag(name = "AI - Battery Health Advisor", description = "AI-powered EV battery health analysis and charging tips")
public class BatteryHealthController {

    private final BatteryHealthService batteryHealthService;

    @PostMapping("/analyze")
    @PreAuthorize("hasAnyRole('USER', 'STATION_OWNER', 'ADMIN')")
    @Operation(summary = "Analyze EV battery health",
               description = "Provides AI-powered battery health assessment, optimal charging range, " +
                             "charger type recommendations, and personalized tips based on vehicle specs, " +
                             "weather conditions, and charging history")
    public ResponseEntity<BatteryHealthResponse> analyze(
            @Valid @RequestBody BatteryHealthRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(batteryHealthService.analyze(request, user));
    }
}
