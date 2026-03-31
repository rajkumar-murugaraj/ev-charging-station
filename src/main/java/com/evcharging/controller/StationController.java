package com.evcharging.controller;

import com.evcharging.dto.request.StationRequest;
import com.evcharging.dto.response.StationResponse;
import com.evcharging.entity.User;
import com.evcharging.service.StationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stations")
@RequiredArgsConstructor
@Tag(name = "Stations", description = "EV Charging Station management")
public class StationController {

    private final StationService stationService;

    @PostMapping
    @PreAuthorize("hasRole('STATION_OWNER')")
    @Operation(summary = "Create a new charging station")
    public ResponseEntity<StationResponse> createStation(
            @Valid @RequestBody StationRequest request,
            @AuthenticationPrincipal User user) {
        return new ResponseEntity<>(stationService.createStation(request, user), HttpStatus.CREATED);
    }

    @GetMapping
    @Operation(summary = "Get all stations (paginated)")
    public ResponseEntity<Page<StationResponse>> getAllStations(
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(stationService.getAllStations(pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get station by ID")
    public ResponseEntity<StationResponse> getStationById(@PathVariable Long id) {
        return ResponseEntity.ok(stationService.getStationById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('STATION_OWNER')")
    @Operation(summary = "Update a station")
    public ResponseEntity<StationResponse> updateStation(
            @PathVariable Long id,
            @Valid @RequestBody StationRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(stationService.updateStation(id, request, user));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('STATION_OWNER', 'ADMIN')")
    @Operation(summary = "Delete a station")
    public ResponseEntity<Void> deleteStation(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        stationService.deleteStation(id, user);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/nearby")
    @Operation(summary = "Find nearby stations by coordinates")
    public ResponseEntity<List<StationResponse>> findNearbyStations(
            @RequestParam Double lat,
            @RequestParam Double lng,
            @RequestParam(defaultValue = "10") Double radius) {
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            throw new com.evcharging.exception.BadRequestException("Invalid coordinates");
        }
        if (radius <= 0 || radius > 100) {
            throw new com.evcharging.exception.BadRequestException("Radius must be between 0 and 100 km");
        }
        return ResponseEntity.ok(stationService.findNearbyStations(lat, lng, radius));
    }

    @GetMapping("/search")
    @Operation(summary = "Search stations by keyword")
    public ResponseEntity<Page<StationResponse>> searchStations(
            @RequestParam String keyword,
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(stationService.searchStations(keyword, pageable));
    }
}
