package com.evcharging.ai.pricing;

import com.evcharging.dto.response.PricingInsightResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai/pricing")
@RequiredArgsConstructor
@Tag(name = "AI - Dynamic Pricing", description = "AI-powered dynamic pricing insights")
public class PricingController {

    private final DynamicPricingService dynamicPricingService;

    @GetMapping("/station/{stationId}")
    @Operation(summary = "Get current dynamic prices for a station",
               description = "Returns real-time dynamic pricing for all slots based on demand, time, and day factors")
    public ResponseEntity<PricingInsightResponse> getStationPricing(@PathVariable Long stationId) {
        return ResponseEntity.ok(dynamicPricingService.getStationPricing(stationId));
    }
}
