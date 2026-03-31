package com.evcharging.ai.demand;

import com.evcharging.dto.response.DemandForecastResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai/demand")
@RequiredArgsConstructor
@Tag(name = "AI - Demand Prediction", description = "AI-powered demand forecasting")
public class DemandController {

    private final DemandPredictionService demandPredictionService;

    @GetMapping("/station/{stationId}")
    @Operation(summary = "Get demand forecast for a station",
               description = "Returns demand prediction based on historical booking patterns with AI insights")
    public ResponseEntity<DemandForecastResponse> getDemandForecast(@PathVariable Long stationId) {
        return ResponseEntity.ok(demandPredictionService.getForecast(stationId));
    }

    @GetMapping("/station/{stationId}/hourly")
    @Operation(summary = "Get hourly demand breakdown",
               description = "Returns detailed hour-by-hour demand forecast for a station")
    public ResponseEntity<DemandForecastResponse> getHourlyDemand(@PathVariable Long stationId) {
        return ResponseEntity.ok(demandPredictionService.getHourlyForecast(stationId));
    }
}
