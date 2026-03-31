package com.evcharging.controller;

import com.evcharging.dto.response.PriceHistoryResponse;
import com.evcharging.service.PriceHistoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/price-history")
@RequiredArgsConstructor
public class PriceHistoryController {
    private final PriceHistoryService priceHistoryService;

    @GetMapping("/station/{stationId}")
    public ResponseEntity<List<PriceHistoryResponse>> getStationHistory(@PathVariable Long stationId, @RequestParam(defaultValue = "7") int days) {
        return ResponseEntity.ok(priceHistoryService.getStationHistory(stationId, days));
    }

    @GetMapping("/slot/{slotId}")
    public ResponseEntity<List<PriceHistoryResponse>> getSlotHistory(@PathVariable Long slotId, @RequestParam(defaultValue = "7") int days) {
        return ResponseEntity.ok(priceHistoryService.getSlotHistory(slotId, days));
    }
}
