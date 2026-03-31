package com.evcharging.ai.analytics;

import com.evcharging.dto.response.StationAnalyticsResponse;
import com.evcharging.dto.response.StationAnalyticsResponse.HourlyUtilization;
import com.evcharging.entity.*;
import com.evcharging.repository.BookingRepository;
import com.evcharging.repository.ReviewRepository;
import com.evcharging.service.StationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
@Slf4j
public class StationAnalyticsService {

    private final BookingRepository bookingRepository;
    private final ReviewRepository reviewRepository;
    private final StationService stationService;
    private final ChatClient.Builder chatClientBuilder;
    private final boolean aiEnabled;

    public StationAnalyticsService(BookingRepository bookingRepository, ReviewRepository reviewRepository,
                                   StationService stationService, ChatClient.Builder chatClientBuilder,
                                   @Value("${spring.ai.openai.api-key:}") String apiKey) {
        this.bookingRepository = bookingRepository;
        this.reviewRepository = reviewRepository;
        this.stationService = stationService;
        this.chatClientBuilder = chatClientBuilder;
        this.aiEnabled = apiKey != null && !apiKey.isBlank() && !apiKey.startsWith("sk-placeholder");
    }

    public StationAnalyticsResponse getAnalytics(Long stationId, User owner, int days) {
        Station station = stationService.getStationEntity(stationId);

        if (!station.getOwner().getId().equals(owner.getId()) && owner.getRole() != Role.ADMIN) {
            throw new com.evcharging.exception.UnauthorizedException("You can only view analytics for your own stations");
        }

        LocalDateTime since = LocalDateTime.now().minusDays(days);
        String period = days + " days";

        // Get bookings for this station in the period (date-filtered at DB level)
        List<Booking> periodBookings = bookingRepository.findByStationIdAndCreatedAtAfter(stationId, since);

        // Revenue calculations
        BigDecimal totalRevenue = periodBookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.COMPLETED || b.getStatus() == BookingStatus.CONFIRMED)
                .map(Booking::getTotalAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long completedBookings = periodBookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.COMPLETED).count();
        long cancelledBookings = periodBookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.CANCELLED).count();
        long totalBookings = periodBookings.size();

        BigDecimal avgRevenue = totalBookings > 0
                ? totalRevenue.divide(BigDecimal.valueOf(Math.max(1, completedBookings)), 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        double completionRate = totalBookings > 0
                ? (double) completedBookings / totalBookings * 100.0 : 0.0;

        // Revenue by day of week
        Map<String, BigDecimal> revenueByDay = new LinkedHashMap<>();
        String[] dayNames = {"Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"};
        for (String day : dayNames) revenueByDay.put(day, BigDecimal.ZERO);

        periodBookings.stream()
                .filter(b -> b.getStartTime() != null && b.getTotalAmount() != null)
                .forEach(b -> {
                    String day = dayNames[b.getStartTime().getDayOfWeek().getValue() - 1];
                    revenueByDay.merge(day, b.getTotalAmount(), BigDecimal::add);
                });

        // Hourly utilization from booking patterns
        List<Object[]> patterns = bookingRepository.findBookingPatterns(stationId, since);
        Map<Integer, Long> hourCounts = new HashMap<>();
        for (Object[] row : patterns) {
            int hour = ((Number) row[1]).intValue();
            long count = ((Number) row[2]).longValue();
            hourCounts.merge(hour, count, Long::sum);
        }

        int totalSlots = station.getSlots() != null ? station.getSlots().size() : 1;
        long maxBookings = hourCounts.values().stream().mapToLong(Long::longValue).max().orElse(1);

        List<HourlyUtilization> hourlyUtilization = IntStream.range(0, 24)
                .mapToObj(hour -> {
                    long count = hourCounts.getOrDefault(hour, 0L);
                    double rate = maxBookings > 0 ? (double) count / maxBookings * 100.0 : 0.0;
                    return HourlyUtilization.builder()
                            .hour(hour)
                            .utilizationRate(Math.round(rate * 10.0) / 10.0)
                            .bookingCount(count)
                            .build();
                })
                .toList();

        String peakHour = hourlyUtilization.stream()
                .max(Comparator.comparingDouble(HourlyUtilization::getUtilizationRate))
                .map(h -> String.format("%02d:00", h.getHour()))
                .orElse("N/A");

        String slowestHour = hourlyUtilization.stream()
                .min(Comparator.comparingDouble(HourlyUtilization::getUtilizationRate))
                .map(h -> String.format("%02d:00", h.getHour()))
                .orElse("N/A");

        double avgUtilization = hourlyUtilization.stream()
                .mapToDouble(HourlyUtilization::getUtilizationRate)
                .average().orElse(0.0);

        // Charger type breakdown
        Map<String, Long> bookingsByCharger = periodBookings.stream()
                .filter(b -> b.getSlot() != null)
                .collect(Collectors.groupingBy(
                        b -> b.getSlot().getChargerType().name(),
                        Collectors.counting()));

        // AI growth insight
        String aiInsight = generateGrowthInsight(station.getName(), totalRevenue, totalBookings,
                completionRate, avgUtilization, peakHour, days);

        return StationAnalyticsResponse.builder()
                .stationId(stationId)
                .stationName(station.getName())
                .period(period)
                .totalRevenue(totalRevenue)
                .averageRevenuePerBooking(avgRevenue)
                .revenueByDay(revenueByDay)
                .totalBookings(totalBookings)
                .completedBookings(completedBookings)
                .cancelledBookings(cancelledBookings)
                .completionRate(Math.round(completionRate * 10.0) / 10.0)
                .averageUtilizationRate(Math.round(avgUtilization * 10.0) / 10.0)
                .hourlyUtilization(hourlyUtilization)
                .peakHour(peakHour)
                .slowestHour(slowestHour)
                .totalSlots(totalSlots)
                .bookingsByChargerType(bookingsByCharger)
                .averageRating(station.getAverageRating())
                .totalReviews(station.getTotalReviews() != null ? station.getTotalReviews().longValue() : 0L)
                .aiGrowthInsight(aiInsight)
                .build();
    }

    private String generateGrowthInsight(String stationName, BigDecimal revenue, long bookings,
                                          double completionRate, double utilization, String peakHour, int days) {
        if (!aiEnabled) {
            return String.format("Station had %d bookings with $%s revenue over the period. " +
                    "Peak usage occurs at %s. Consider promotions during off-peak hours to boost utilization.",
                    bookings, revenue, peakHour);
        }
        try {
            String prompt = String.format("""
                    You are a business analytics AI for EV charging stations. Analyze this data for station "%s" (last %d days):
                    - Total revenue: $%s
                    - Total bookings: %d
                    - Completion rate: %.1f%%
                    - Average utilization: %.1f%%
                    - Peak hour: %s

                    Provide a concise 3-sentence growth insight with:
                    1. Performance summary
                    2. Key opportunity identified
                    3. One actionable recommendation to increase revenue
                    """, stationName, days, revenue, bookings, completionRate, utilization, peakHour);

            return chatClientBuilder.build()
                    .prompt()
                    .user(prompt)
                    .call()
                    .content();
        } catch (Exception e) {
            log.warn("Failed to generate analytics AI insight: {}", e.getMessage());
            return String.format("Station had %d bookings with $%s revenue over the period. " +
                    "Peak usage occurs at %s. Consider promotions during off-peak hours to boost utilization.",
                    bookings, revenue, peakHour);
        }
    }

}
