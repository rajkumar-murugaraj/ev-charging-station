package com.evcharging.controller;

import com.evcharging.dto.request.WaitlistRequest;
import com.evcharging.dto.response.WaitlistResponse;
import com.evcharging.entity.User;
import com.evcharging.service.WaitlistService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/waitlist")
@RequiredArgsConstructor
public class WaitlistController {
    private final WaitlistService waitlistService;

    @PostMapping
    public ResponseEntity<WaitlistResponse> join(@Valid @RequestBody WaitlistRequest request, @AuthenticationPrincipal User user) {
        return new ResponseEntity<>(waitlistService.joinWaitlist(request, user), HttpStatus.CREATED);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> leave(@PathVariable Long id, @AuthenticationPrincipal User user) {
        waitlistService.leaveWaitlist(id, user);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<List<WaitlistResponse>> getMyWaitlist(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(waitlistService.getUserWaitlist(user));
    }
}
