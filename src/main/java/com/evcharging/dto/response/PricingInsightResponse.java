package com.evcharging.dto.response;

import com.evcharging.entity.ChargerType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PricingInsightResponse {

    private Long stationId;
    private String stationName;
    private String currentDemandLevel;
    private List<SlotPricing> slotPrices;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SlotPricing {
        private Long slotId;
        private String slotNumber;
        private ChargerType chargerType;
        private BigDecimal basePrice;
        private BigDecimal dynamicPrice;
        private Double multiplier;
        private String pricingReason;
    }
}
