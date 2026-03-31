package com.evcharging.controller;

import com.evcharging.dto.request.VehicleRequest;
import com.evcharging.dto.response.VehicleResponse;
import com.evcharging.entity.User;
import com.evcharging.service.VehicleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vehicles")
@RequiredArgsConstructor
public class VehicleController {
    private final VehicleService vehicleService;

    @PostMapping
    public ResponseEntity<VehicleResponse> create(@Valid @RequestBody VehicleRequest request, @AuthenticationPrincipal User user) {
        return new ResponseEntity<>(vehicleService.createVehicle(request, user), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<VehicleResponse>> getAll(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(vehicleService.getUserVehicles(user));
    }

    @PutMapping("/{id}")
    public ResponseEntity<VehicleResponse> update(@PathVariable Long id, @Valid @RequestBody VehicleRequest request, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(vehicleService.updateVehicle(id, request, user));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, @AuthenticationPrincipal User user) {
        vehicleService.deleteVehicle(id, user);
        return ResponseEntity.noContent().build();
    }
}
