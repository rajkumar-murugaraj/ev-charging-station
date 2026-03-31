package com.evcharging.service;

import com.evcharging.dto.response.AuditLogResponse;
import com.evcharging.entity.AuditLog;
import com.evcharging.entity.User;
import com.evcharging.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuditLogService {
    private final AuditLogRepository auditLogRepository;

    @Async
    public void log(User user, String action, String entityType, Long entityId, String details) {
        AuditLog log = AuditLog.builder()
                .userId(user != null ? user.getId() : null)
                .userName(user != null ? user.getName() : null)
                .action(action).entityType(entityType).entityId(entityId).details(details).build();
        auditLogRepository.save(log);
    }

    @Async
    public void log(String action, String entityType, Long entityId, String details) {
        AuditLog logEntry = AuditLog.builder()
                .action(action).entityType(entityType).entityId(entityId).details(details).build();
        auditLogRepository.save(logEntry);
    }

    public Page<AuditLogResponse> getAll(Pageable pageable) {
        return auditLogRepository.findAllByOrderByCreatedAtDesc(pageable).map(this::mapToResponse);
    }

    public Page<AuditLogResponse> getByUser(Long userId, Pageable pageable) {
        return auditLogRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable).map(this::mapToResponse);
    }

    public Page<AuditLogResponse> getByEntity(String entityType, Long entityId, Pageable pageable) {
        return auditLogRepository.findByEntityTypeAndEntityIdOrderByCreatedAtDesc(entityType, entityId, pageable).map(this::mapToResponse);
    }

    private AuditLogResponse mapToResponse(AuditLog l) {
        return AuditLogResponse.builder()
                .id(l.getId()).userId(l.getUserId()).userName(l.getUserName())
                .action(l.getAction()).entityType(l.getEntityType()).entityId(l.getEntityId())
                .details(l.getDetails()).ipAddress(l.getIpAddress()).createdAt(l.getCreatedAt()).build();
    }
}
