package com.evcharging.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class FavoriteResponse {
    private Long id;
    private Long stationId;
    private String stationName;
    private String stationAddress;
    private Double averageRating;
    private Integer availableSlots;
    private Boolean notifyOnAvailable;
    private LocalDateTime createdAt;
}
