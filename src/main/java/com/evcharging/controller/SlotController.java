package com.evcharging.controller;

import com.evcharging.dto.request.SlotRequest;
import com.evcharging.dto.response.SlotResponse;
import com.evcharging.entity.User;
import com.evcharging.service.SlotService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stations/{stationId}/slots")
@RequiredArgsConstructor
@Tag(name = "Charging Slots", description = "Manage charging slots for stations")
public class SlotController {

    private final SlotService slotService;

    @PostMapping
    @PreAuthorize("hasRole('STATION_OWNER')")
    @Operation(summary = "Add a charging slot to a station")
    public ResponseEntity<SlotResponse> createSlot(
            @PathVariable Long stationId,
            @Valid @RequestBody SlotRequest request,
            @AuthenticationPrincipal User user) {
        return new ResponseEntity<>(slotService.createSlot(stationId, request, user), HttpStatus.CREATED);
    }

    @GetMapping
    @Operation(summary = "Get all slots for a station")
    public ResponseEntity<List<SlotResponse>> getSlotsByStation(@PathVariable Long stationId) {
        return ResponseEntity.ok(slotService.getSlotsByStation(stationId));
    }

    @PutMapping("/{slotId}")
    @PreAuthorize("hasRole('STATION_OWNER')")
    @Operation(summary = "Update a charging slot")
    public ResponseEntity<SlotResponse> updateSlot(
            @PathVariable Long stationId,
            @PathVariable Long slotId,
            @Valid @RequestBody SlotRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(slotService.updateSlot(stationId, slotId, request, user));
    }

    @DeleteMapping("/{slotId}")
    @PreAuthorize("hasRole('STATION_OWNER')")
    @Operation(summary = "Delete a charging slot")
    public ResponseEntity<Void> deleteSlot(
            @PathVariable Long stationId,
            @PathVariable Long slotId,
            @AuthenticationPrincipal User user) {
        slotService.deleteSlot(stationId, slotId, user);
        return ResponseEntity.noContent().build();
    }
}
