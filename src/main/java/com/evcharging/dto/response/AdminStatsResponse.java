package com.evcharging.dto.response;

import lombok.*;
import java.math.BigDecimal;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AdminStatsResponse {
    private Long totalUsers;
    private Long totalStations;
    private Long totalBookings;
    private BigDecimal totalRevenue;
    private Long totalSlots;
    private Long availableSlots;
    private Long activeBookings;
    private Double avgRating;
}
