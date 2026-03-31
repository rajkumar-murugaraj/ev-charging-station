package com.evcharging.controller;

import com.evcharging.dto.request.StartSessionRequest;
import com.evcharging.dto.response.ChargingSessionResponse;
import com.evcharging.entity.User;
import com.evcharging.service.ChargingSessionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
@RequiredArgsConstructor
public class ChargingSessionController {
    private final ChargingSessionService sessionService;

    @PostMapping
    public ResponseEntity<ChargingSessionResponse> start(@Valid @RequestBody StartSessionRequest request, @AuthenticationPrincipal User user) {
        return new ResponseEntity<>(sessionService.startSession(request, user), HttpStatus.CREATED);
    }

    @PutMapping("/{id}/stop")
    public ResponseEntity<ChargingSessionResponse> stop(@PathVariable Long id, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(sessionService.stopSession(id, user));
    }

    @GetMapping("/active")
    public ResponseEntity<List<ChargingSessionResponse>> getActive(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(sessionService.getActiveSessions(user));
    }

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<ChargingSessionResponse> getByBooking(@PathVariable Long bookingId) {
        ChargingSessionResponse session = sessionService.getByBooking(bookingId);
        return session != null ? ResponseEntity.ok(session) : ResponseEntity.noContent().build();
    }
}
