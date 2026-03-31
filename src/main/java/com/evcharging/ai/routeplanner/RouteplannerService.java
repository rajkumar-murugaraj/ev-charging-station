package com.evcharging.ai.routeplanner;

import com.evcharging.ai.demand.DemandPredictionService;
import com.evcharging.ai.pricing.DynamicPricingService;
import com.evcharging.dto.request.RoutePlanRequest;
import com.evcharging.dto.response.RoutePlanResponse;
import com.evcharging.dto.response.RoutePlanResponse.RouteStop;
import com.evcharging.entity.ChargingSlot;
import com.evcharging.entity.SlotStatus;
import com.evcharging.entity.Station;
import com.evcharging.repository.ChargingSlotRepository;
import com.evcharging.repository.StationRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Slf4j
public class RouteplannerService {

    private final StationRepository stationRepository;
    private final ChargingSlotRepository slotRepository;
    private final DemandPredictionService demandPredictionService;
    private final DynamicPricingService dynamicPricingService;
    private final ChatClient.Builder chatClientBuilder;
    private final boolean aiEnabled;

    public RouteplannerService(StationRepository stationRepository, ChargingSlotRepository slotRepository,
                               DemandPredictionService demandPredictionService, DynamicPricingService dynamicPricingService,
                               ChatClient.Builder chatClientBuilder,
                               @Value("${spring.ai.openai.api-key:}") String apiKey) {
        this.stationRepository = stationRepository;
        this.slotRepository = slotRepository;
        this.demandPredictionService = demandPredictionService;
        this.dynamicPricingService = dynamicPricingService;
        this.chatClientBuilder = chatClientBuilder;
        this.aiEnabled = apiKey != null && !apiKey.isBlank() && !apiKey.startsWith("sk-placeholder");
    }

    private static final double MIN_BATTERY_PERCENT = 15.0;
    private static final double CHARGE_TARGET_PERCENT = 80.0;
    private static final double AVERAGE_SPEED_KMH = 80.0;

    public RoutePlanResponse planRoute(RoutePlanRequest request) {
        validateCoordinates(request.getStartLatitude(), request.getStartLongitude(), "Start");
        validateCoordinates(request.getEndLatitude(), request.getEndLongitude(), "End");

        if (request.getConsumptionPerKm() <= 0) {
            throw new com.evcharging.exception.BadRequestException("Consumption per km must be positive");
        }

        double totalDistance = haversineDistance(
                request.getStartLatitude(), request.getStartLongitude(),
                request.getEndLatitude(), request.getEndLongitude());

        double rangeKm = (request.getCurrentBatteryPercent() / 100.0) * request.getBatteryCapacityKwh()
                / request.getConsumptionPerKm();

        List<RouteStop> stops = new ArrayList<>();
        int stopNumber = 1;

        // Start point
        stops.add(RouteStop.builder()
                .stopNumber(stopNumber++)
                .type("START")
                .latitude(request.getStartLatitude())
                .longitude(request.getStartLongitude())
                .estimatedBatteryOnArrival(request.getCurrentBatteryPercent())
                .estimatedBatteryOnDeparture(request.getCurrentBatteryPercent())
                .distanceFromPreviousKm(0.0)
                .build());

        // Check if we can make it without stopping
        double batteryNeeded = totalDistance * request.getConsumptionPerKm();
        double currentBatteryKwh = (request.getCurrentBatteryPercent() / 100.0) * request.getBatteryCapacityKwh();

        BigDecimal totalCost = BigDecimal.ZERO;
        double totalChargeTime = 0;

        if (batteryNeeded > currentBatteryKwh * (1 - MIN_BATTERY_PERCENT / 100.0)) {
            // Need charging stops — find optimal stations along the route
            double currentLat = request.getStartLatitude();
            double currentLng = request.getStartLongitude();
            double remainingBatteryKwh = currentBatteryKwh;
            double distanceCovered = 0;

            while (true) {
                // How far can we go with current battery (leaving 15% reserve)?
                double usableBatteryKwh = remainingBatteryKwh - (MIN_BATTERY_PERCENT / 100.0 * request.getBatteryCapacityKwh());
                double drivableKm = usableBatteryKwh / request.getConsumptionPerKm();

                // Calculate intermediate point along the route at ~70% of drivable range
                double searchDistance = Math.min(drivableKm * 0.7, totalDistance - distanceCovered);
                if (searchDistance <= 0 || distanceCovered + drivableKm >= totalDistance) break;

                double fraction = (distanceCovered + searchDistance) / totalDistance;
                double searchLat = request.getStartLatitude() + fraction * (request.getEndLatitude() - request.getStartLatitude());
                double searchLng = request.getStartLongitude() + fraction * (request.getEndLongitude() - request.getStartLongitude());

                // Find nearby stations at that point
                List<Long> nearbyIds = stationRepository.findNearbyStationIds(
                        searchLat, searchLng, request.getMaxDetourKm());

                if (nearbyIds.isEmpty()) {
                    // Expand search radius
                    nearbyIds = stationRepository.findNearbyStationIds(searchLat, searchLng, 30.0);
                }

                List<Station> nearbyStations = nearbyIds.isEmpty()
                        ? List.of()
                        : stationRepository.findAllByIdWithGraph(nearbyIds);

                if (nearbyStations.isEmpty()) break;

                // Score and pick the best station
                Station bestStation = selectBestStation(nearbyStations, request);
                if (bestStation == null) break;

                double distToStation = haversineDistance(currentLat, currentLng,
                        bestStation.getLatitude(), bestStation.getLongitude());

                double batteryUsedKwh = distToStation * request.getConsumptionPerKm();
                remainingBatteryKwh -= batteryUsedKwh;
                double arrivalBatteryPercent = (remainingBatteryKwh / request.getBatteryCapacityKwh()) * 100.0;

                // Charge to 80%
                double chargeNeededKwh = (CHARGE_TARGET_PERCENT / 100.0 * request.getBatteryCapacityKwh()) - remainingBatteryKwh;
                double chargeTimeMinutes = estimateChargeTime(chargeNeededKwh, bestStation);

                // Get best slot info
                List<ChargingSlot> availableSlots = slotRepository.findByStationIdAndStatus(
                        bestStation.getId(), SlotStatus.AVAILABLE);
                ChargingSlot bestSlot = selectBestSlot(availableSlots, request);

                BigDecimal chargeCost = BigDecimal.ZERO;
                if (bestSlot != null) {
                    BigDecimal dynamicPrice = dynamicPricingService.calculatePrice(bestSlot, LocalDateTime.now());
                    chargeCost = dynamicPrice.multiply(BigDecimal.valueOf(chargeTimeMinutes / 60.0))
                            .setScale(2, RoundingMode.HALF_UP);
                }

                String demandLevel;
                try {
                    double demandScore = demandPredictionService.getDemandScoreForTime(bestStation.getId(), LocalDateTime.now());
                    demandLevel = demandScore >= 0.6 ? "HIGH" : demandScore >= 0.3 ? "MODERATE" : "LOW";
                } catch (Exception e) {
                    demandLevel = "UNKNOWN";
                }

                stops.add(RouteStop.builder()
                        .stopNumber(stopNumber++)
                        .type("CHARGING")
                        .stationId(bestStation.getId())
                        .stationName(bestStation.getName())
                        .address(bestStation.getAddress())
                        .latitude(bestStation.getLatitude())
                        .longitude(bestStation.getLongitude())
                        .distanceFromPreviousKm(Math.round(distToStation * 10.0) / 10.0)
                        .estimatedBatteryOnArrival(Math.round(arrivalBatteryPercent * 10.0) / 10.0)
                        .estimatedBatteryOnDeparture(CHARGE_TARGET_PERCENT)
                        .chargerType(bestSlot != null ? bestSlot.getChargerType() : null)
                        .pricePerHour(bestSlot != null ? bestSlot.getPricePerHour() : null)
                        .estimatedChargeTimeMinutes(Math.round(chargeTimeMinutes * 10.0) / 10.0)
                        .demandLevel(demandLevel)
                        .build());

                totalCost = totalCost.add(chargeCost);
                totalChargeTime += chargeTimeMinutes;
                remainingBatteryKwh = (CHARGE_TARGET_PERCENT / 100.0) * request.getBatteryCapacityKwh();
                currentLat = bestStation.getLatitude();
                currentLng = bestStation.getLongitude();
                distanceCovered += distToStation;
            }
        }

        // End point
        double lastLat = stops.get(stops.size() - 1).getLatitude();
        double lastLng = stops.get(stops.size() - 1).getLongitude();
        double finalLegDist = haversineDistance(lastLat, lastLng,
                request.getEndLatitude(), request.getEndLongitude());

        stops.add(RouteStop.builder()
                .stopNumber(stopNumber)
                .type("DESTINATION")
                .latitude(request.getEndLatitude())
                .longitude(request.getEndLongitude())
                .distanceFromPreviousKm(Math.round(finalLegDist * 10.0) / 10.0)
                .build());

        int chargingStops = (int) stops.stream().filter(s -> "CHARGING".equals(s.getType())).count();
        double travelTimeMinutes = (totalDistance / AVERAGE_SPEED_KMH) * 60.0 + totalChargeTime;

        String aiTip = generateRouteTip(totalDistance, chargingStops, totalChargeTime);

        return RoutePlanResponse.builder()
                .totalDistanceKm(Math.round(totalDistance * 10.0) / 10.0)
                .estimatedTravelTimeMinutes(Math.round(travelTimeMinutes * 10.0) / 10.0)
                .chargingStops(chargingStops)
                .estimatedChargingCost(totalCost)
                .estimatedChargingTimeMinutes(Math.round(totalChargeTime * 10.0) / 10.0)
                .stops(stops)
                .aiTip(aiTip)
                .build();
    }

    private Station selectBestStation(List<Station> stations, RoutePlanRequest request) {
        return stations.stream()
                .max(Comparator.comparingDouble(station -> {
                    double score = 0;
                    // Rating
                    if (station.getAverageRating() != null) score += station.getAverageRating() * 10;
                    // Available slots
                    if (station.getSlots() != null) {
                        long available = station.getSlots().stream()
                                .filter(s -> s.getStatus() == SlotStatus.AVAILABLE).count();
                        score += available * 5;
                        // Preferred charger type
                        if (request.getPreferredChargerType() != null) {
                            boolean hasPreferred = station.getSlots().stream()
                                    .anyMatch(s -> s.getChargerType() == request.getPreferredChargerType());
                            if (hasPreferred) score += 20;
                        }
                    }
                    return score;
                }))
                .orElse(stations.isEmpty() ? null : stations.get(0));
    }

    private ChargingSlot selectBestSlot(List<ChargingSlot> slots, RoutePlanRequest request) {
        if (slots.isEmpty()) return null;
        if (request.getPreferredChargerType() != null) {
            return slots.stream()
                    .filter(s -> s.getChargerType() == request.getPreferredChargerType())
                    .findFirst()
                    .orElse(slots.get(0));
        }
        // Prefer DC_FAST for route charging
        return slots.stream()
                .sorted(Comparator.comparingInt(s -> switch (s.getChargerType()) {
                    case DC_FAST -> 0;
                    case AC_FAST -> 1;
                    case AC_SLOW -> 2;
                }))
                .findFirst()
                .orElse(slots.get(0));
    }

    private double estimateChargeTime(double kwhNeeded, Station station) {
        // Estimate based on charger types available
        double maxChargeRate = 7.0; // kW default (AC_SLOW)
        if (station.getSlots() != null) {
            for (var slot : station.getSlots()) {
                double rate = switch (slot.getChargerType()) {
                    case DC_FAST -> 50.0;
                    case AC_FAST -> 22.0;
                    case AC_SLOW -> 7.0;
                };
                maxChargeRate = Math.max(maxChargeRate, rate);
            }
        }
        return (kwhNeeded / maxChargeRate) * 60.0;
    }

    private String generateRouteTip(double totalDistance, int chargingStops, double chargeTime) {
        if (!aiEnabled) {
            if (chargingStops == 0) {
                return "Great news! You can make this trip without stopping to charge.";
            }
            return String.format("Plan for %d charging stop(s). Consider starting with a full charge for the best experience.", chargingStops);
        }
        try {
            String prompt = String.format("""
                    You are an EV travel assistant. The user is planning a %.0f km trip that requires %d charging stops \
                    with approximately %.0f minutes of total charging time. \
                    Give a brief 2-sentence practical tip about the trip. Include advice about timing, battery management, \
                    or making the most of charging stops. Be concise and helpful.
                    """, totalDistance, chargingStops, chargeTime);

            return chatClientBuilder.build()
                    .prompt()
                    .user(prompt)
                    .call()
                    .content();
        } catch (Exception e) {
            log.warn("Failed to generate route tip: {}", e.getMessage());
            if (chargingStops == 0) {
                return "Great news! You can make this trip without stopping to charge.";
            }
            return String.format("Plan for %d charging stop(s). Consider starting with a full charge for the best experience.", chargingStops);
        }
    }

    private void validateCoordinates(double lat, double lng, String label) {
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            throw new com.evcharging.exception.BadRequestException(
                    label + " coordinates are invalid (lat: -90 to 90, lng: -180 to 180)");
        }
    }

    private double haversineDistance(double lat1, double lon1, double lat2, double lon2) {
        double R = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                   Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                   Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
}
