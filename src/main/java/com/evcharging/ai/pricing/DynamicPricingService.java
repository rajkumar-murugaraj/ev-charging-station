package com.evcharging.ai.pricing;

import com.evcharging.ai.demand.DemandPredictionService;
import com.evcharging.dto.response.PricingInsightResponse;
import com.evcharging.dto.response.PricingInsightResponse.SlotPricing;
import com.evcharging.entity.ChargingSlot;
import com.evcharging.entity.SlotStatus;
import com.evcharging.entity.Station;
import com.evcharging.repository.ChargingSlotRepository;
import com.evcharging.service.StationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class DynamicPricingService {

    private final DemandPredictionService demandPredictionService;
    private final StationService stationService;
    private final ChargingSlotRepository slotRepository;

    @Value("${ai.pricing.min-multiplier:0.5}")
    private double minMultiplier;

    @Value("${ai.pricing.max-multiplier:2.5}")
    private double maxMultiplier;

    @Value("${ai.pricing.high-demand-threshold:0.8}")
    private double highDemandThreshold;

    @Value("${ai.pricing.low-demand-threshold:0.2}")
    private double lowDemandThreshold;

    public BigDecimal calculatePrice(ChargingSlot slot, LocalDateTime bookingTime) {
        double demandFactor = calculateDemandFactor(slot.getStation().getId(), bookingTime);
        double timeFactor = calculateTimeFactor(bookingTime);
        double dayFactor = calculateDayFactor(bookingTime);

        double multiplier = demandFactor * timeFactor * dayFactor;
        multiplier = Math.max(minMultiplier, Math.min(maxMultiplier, multiplier));

        BigDecimal dynamicPrice = slot.getPricePerHour()
                .multiply(BigDecimal.valueOf(multiplier))
                .setScale(2, RoundingMode.HALF_UP);

        log.debug("Dynamic pricing for slot {}: base={}, multiplier={} (demand={}, time={}, day={}), final={}",
                slot.getId(), slot.getPricePerHour(), multiplier, demandFactor, timeFactor, dayFactor, dynamicPrice);

        return dynamicPrice;
    }

    public PricingInsightResponse getStationPricing(Long stationId) {
        Station station = stationService.getStationEntity(stationId);
        List<ChargingSlot> slots = slotRepository.findByStationId(stationId);
        LocalDateTime now = LocalDateTime.now();

        double demandScore = demandPredictionService.getDemandScoreForTime(stationId, now);
        String demandLevel = getDemandLevel(demandScore);

        List<SlotPricing> slotPrices = slots.stream()
                .map(slot -> {
                    BigDecimal dynamicPrice = calculatePrice(slot, now);
                    double multiplier = dynamicPrice.doubleValue() / slot.getPricePerHour().doubleValue();

                    return SlotPricing.builder()
                            .slotId(slot.getId())
                            .slotNumber(slot.getSlotNumber())
                            .chargerType(slot.getChargerType())
                            .basePrice(slot.getPricePerHour())
                            .dynamicPrice(dynamicPrice)
                            .multiplier(Math.round(multiplier * 100.0) / 100.0)
                            .pricingReason(buildPricingReason(multiplier, demandLevel, now))
                            .build();
                })
                .toList();

        return PricingInsightResponse.builder()
                .stationId(stationId)
                .stationName(station.getName())
                .currentDemandLevel(demandLevel)
                .slotPrices(slotPrices)
                .build();
    }

    private double calculateDemandFactor(Long stationId, LocalDateTime dateTime) {
        try {
            double demandScore = demandPredictionService.getDemandScoreForTime(stationId, dateTime);

            if (demandScore >= highDemandThreshold) {
                return 1.3 + (demandScore - highDemandThreshold) * 2.0;
            } else if (demandScore <= lowDemandThreshold) {
                return 0.7 + demandScore;
            }
            return 0.9 + (demandScore * 0.4);
        } catch (Exception e) {
            log.warn("Could not calculate demand factor for station {}: {}", stationId, e.getMessage());
            return 1.0;
        }
    }

    private double calculateTimeFactor(LocalDateTime dateTime) {
        int hour = dateTime.getHour();

        // Morning peak: 6-9 AM
        if (hour >= 6 && hour <= 9) return 1.2;
        // Evening peak: 5-8 PM
        if (hour >= 17 && hour <= 20) return 1.25;
        // Night off-peak: 11 PM - 5 AM
        if (hour >= 23 || hour <= 5) return 0.8;
        // Normal hours
        return 1.0;
    }

    private double calculateDayFactor(LocalDateTime dateTime) {
        DayOfWeek day = dateTime.getDayOfWeek();
        if (day == DayOfWeek.SATURDAY || day == DayOfWeek.SUNDAY) {
            return 1.15;
        }
        if (day == DayOfWeek.FRIDAY) {
            return 1.05;
        }
        return 1.0;
    }

    private String getDemandLevel(double score) {
        if (score >= 0.8) return "VERY_HIGH";
        if (score >= 0.6) return "HIGH";
        if (score >= 0.4) return "MODERATE";
        if (score >= 0.2) return "LOW";
        return "VERY_LOW";
    }

    private String buildPricingReason(double multiplier, String demandLevel, LocalDateTime time) {
        StringBuilder reason = new StringBuilder();

        if (multiplier > 1.2) {
            reason.append("Surge pricing active. ");
        } else if (multiplier < 0.9) {
            reason.append("Off-peak discount applied. ");
        }

        reason.append(String.format("Demand: %s. ", demandLevel));

        int hour = time.getHour();
        if (hour >= 6 && hour <= 9) reason.append("Morning rush hour. ");
        else if (hour >= 17 && hour <= 20) reason.append("Evening rush hour. ");
        else if (hour >= 23 || hour <= 5) reason.append("Night discount. ");

        DayOfWeek day = time.getDayOfWeek();
        if (day == DayOfWeek.SATURDAY || day == DayOfWeek.SUNDAY) {
            reason.append("Weekend rate.");
        }

        return reason.toString().trim();
    }
}
