package com.evcharging.dto.request;

import com.evcharging.entity.TicketPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class MaintenanceTicketRequest {
    @NotNull(message = "Station ID is required")
    private Long stationId;
    private Long slotId;
    @NotBlank(message = "Title is required")
    private String title;
    private String description;
    private TicketPriority priority;
}
