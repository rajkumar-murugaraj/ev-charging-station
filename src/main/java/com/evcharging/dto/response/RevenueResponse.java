package com.evcharging.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class RevenueResponse {
    private BigDecimal totalRevenue;
    private Long totalBookings;
    private BigDecimal averagePerBooking;
    private Map<String, BigDecimal> dailyRevenue;
    private Map<String, BigDecimal> weeklyRevenue;
    private Map<String, BigDecimal> monthlyRevenue;
    private List<SlotRevenueDetail> topSlots;

    @Data @NoArgsConstructor @AllArgsConstructor @Builder
    public static class SlotRevenueDetail {
        private Long slotId;
        private String slotNumber;
        private String chargerType;
        private BigDecimal revenue;
        private Long bookingCount;
    }
}
