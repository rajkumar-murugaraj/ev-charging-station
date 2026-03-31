package com.evcharging.controller;

import com.evcharging.dto.response.AuditLogResponse;
import com.evcharging.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/audit-logs")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AuditLogController {
    private final AuditLogService auditLogService;

    @GetMapping
    public ResponseEntity<Page<AuditLogResponse>> getAll(@PageableDefault(size = 50) Pageable pageable) {
        return ResponseEntity.ok(auditLogService.getAll(pageable));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<Page<AuditLogResponse>> getByUser(@PathVariable Long userId, @PageableDefault(size = 50) Pageable pageable) {
        return ResponseEntity.ok(auditLogService.getByUser(userId, pageable));
    }

    @GetMapping("/entity/{entityType}/{entityId}")
    public ResponseEntity<Page<AuditLogResponse>> getByEntity(@PathVariable String entityType, @PathVariable Long entityId, @PageableDefault(size = 50) Pageable pageable) {
        return ResponseEntity.ok(auditLogService.getByEntity(entityType, entityId, pageable));
    }
}
