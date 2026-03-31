package com.evcharging.ai.routeplanner;

import com.evcharging.dto.request.RoutePlanRequest;
import com.evcharging.dto.response.RoutePlanResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai/route")
@RequiredArgsConstructor
@Tag(name = "AI - Route Planner", description = "AI-powered smart charging route planning")
public class RoutePlannerController {

    private final RouteplannerService routeplannerService;

    @PostMapping("/plan")
    @PreAuthorize("hasAnyRole('USER', 'STATION_OWNER', 'ADMIN')")
    @Operation(summary = "Plan an optimized charging route",
               description = "Calculate the best multi-stop charging route based on battery level, " +
                             "vehicle specs, station availability, demand, and dynamic pricing")
    public ResponseEntity<RoutePlanResponse> planRoute(@Valid @RequestBody RoutePlanRequest request) {
        return ResponseEntity.ok(routeplannerService.planRoute(request));
    }
}
