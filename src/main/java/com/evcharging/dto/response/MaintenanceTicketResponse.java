package com.evcharging.dto.response;

import com.evcharging.entity.TicketPriority;
import com.evcharging.entity.TicketStatus;
import lombok.*;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class MaintenanceTicketResponse {
    private Long id;
    private Long stationId;
    private String stationName;
    private Long slotId;
    private String slotNumber;
    private String title;
    private String description;
    private TicketStatus status;
    private TicketPriority priority;
    private String reportedByName;
    private LocalDateTime resolvedAt;
    private LocalDateTime createdAt;
}
