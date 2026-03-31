package com.evcharging.controller;

import com.evcharging.entity.User;
import com.evcharging.service.ExportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/export")
@RequiredArgsConstructor
public class ExportController {
    private final ExportService exportService;

    @GetMapping("/bookings/csv")
    public ResponseEntity<byte[]> exportMyBookings(@AuthenticationPrincipal User user) {
        byte[] csv = exportService.exportBookingsCSV(user.getId());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=bookings.csv")
                .contentType(MediaType.parseMediaType("text/csv")).body(csv);
    }

    @GetMapping("/station/{stationId}/bookings/csv")
    public ResponseEntity<byte[]> exportStationBookings(@PathVariable Long stationId) {
        byte[] csv = exportService.exportStationBookingsCSV(stationId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=station-bookings.csv")
                .contentType(MediaType.parseMediaType("text/csv")).body(csv);
    }

    @GetMapping("/booking/{bookingId}/invoice")
    public ResponseEntity<byte[]> downloadInvoice(@PathVariable Long bookingId) {
        byte[] pdf = exportService.generateInvoicePDF(bookingId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=invoice-" + bookingId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF).body(pdf);
    }
}
