package com.evcharging.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StationAnalyticsResponse {

    private Long stationId;
    private String stationName;
    private String period;

    // Revenue
    private BigDecimal totalRevenue;
    private BigDecimal averageRevenuePerBooking;
    private Map<String, BigDecimal> revenueByDay;

    // Bookings
    private Long totalBookings;
    private Long completedBookings;
    private Long cancelledBookings;
    private Double completionRate;

    // Utilization
    private Double averageUtilizationRate;
    private List<HourlyUtilization> hourlyUtilization;
    private String peakHour;
    private String slowestHour;

    // Slots
    private Integer totalSlots;
    private Map<String, Long> bookingsByChargerType;

    // Ratings
    private Double averageRating;
    private Long totalReviews;

    // AI Insight
    private String aiGrowthInsight;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class HourlyUtilization {
        private Integer hour;
        private Double utilizationRate;
        private Long bookingCount;
    }
}
