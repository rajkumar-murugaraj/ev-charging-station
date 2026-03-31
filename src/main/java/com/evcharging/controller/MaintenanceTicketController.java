package com.evcharging.controller;

import com.evcharging.dto.request.MaintenanceTicketRequest;
import com.evcharging.dto.response.MaintenanceTicketResponse;
import com.evcharging.entity.TicketStatus;
import com.evcharging.entity.User;
import com.evcharging.service.MaintenanceTicketService;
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

@RestController
@RequestMapping("/api/maintenance")
@RequiredArgsConstructor
public class MaintenanceTicketController {
    private final MaintenanceTicketService ticketService;

    @PostMapping
    @PreAuthorize("hasRole('STATION_OWNER')")
    public ResponseEntity<MaintenanceTicketResponse> create(@Valid @RequestBody MaintenanceTicketRequest request, @AuthenticationPrincipal User user) {
        return new ResponseEntity<>(ticketService.createTicket(request, user), HttpStatus.CREATED);
    }

    @GetMapping("/station/{stationId}")
    @PreAuthorize("hasAnyRole('STATION_OWNER', 'ADMIN')")
    public ResponseEntity<Page<MaintenanceTicketResponse>> getByStation(@PathVariable Long stationId, @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ticketService.getStationTickets(stationId, pageable));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('STATION_OWNER')")
    public ResponseEntity<MaintenanceTicketResponse> updateStatus(@PathVariable Long id, @RequestParam TicketStatus status, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ticketService.updateStatus(id, status, user));
    }
}
