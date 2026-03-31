package com.evcharging.ai.demand;

import com.evcharging.dto.response.DemandForecastResponse;
import com.evcharging.dto.response.DemandForecastResponse.HourlyDemand;
import com.evcharging.entity.Station;
import com.evcharging.repository.BookingRepository;
import com.evcharging.service.StationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
@Slf4j
public class DemandPredictionService {

    private final BookingRepository bookingRepository;
    private final StationService stationService;
    private final ChatClient.Builder chatClientBuilder;
    private final boolean aiEnabled;

    public DemandPredictionService(BookingRepository bookingRepository,
                                   StationService stationService,
                                   ChatClient.Builder chatClientBuilder,
                                   @Value("${spring.ai.openai.api-key:}") String apiKey) {
        this.bookingRepository = bookingRepository;
        this.stationService = stationService;
        this.chatClientBuilder = chatClientBuilder;
        this.aiEnabled = apiKey != null && !apiKey.isBlank() && !apiKey.startsWith("sk-placeholder");
        if (!aiEnabled) {
            log.warn("OpenAI API key not configured. AI insights will be disabled.");
        }
    }

    private static final String[] DAY_NAMES = {"Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"};

    public DemandForecastResponse getForecast(Long stationId) {
        Station station = stationService.getStationEntity(stationId);
        LocalDateTime since = LocalDateTime.now().minusDays(90);
        List<Object[]> patterns = bookingRepository.findBookingPatterns(stationId, since);

        // Build hourly demand map: hour -> list of booking counts
        Map<Integer, List<Long>> hourlyData = new HashMap<>();
        Map<Integer, List<Long>> dayData = new HashMap<>();

        for (Object[] row : patterns) {
            int dayOfWeek = ((Number) row[0]).intValue();
            int hour = ((Number) row[1]).intValue();
            long count = ((Number) row[2]).longValue();

            hourlyData.computeIfAbsent(hour, k -> new ArrayList<>()).add(count);
            dayData.computeIfAbsent(dayOfWeek, k -> new ArrayList<>()).add(count);
        }

        // Calculate hourly forecast
        List<HourlyDemand> hourlyForecast = IntStream.range(0, 24)
                .mapToObj(hour -> {
                    List<Long> counts = hourlyData.getOrDefault(hour, List.of(0L));
                    double avgBookings = counts.stream().mapToLong(Long::longValue).average().orElse(0.0);
                    double demandScore = Math.min(1.0, avgBookings / 5.0); // Normalize to 0-1

                    return HourlyDemand.builder()
                            .hour(hour)
                            .demandScore(Math.round(demandScore * 100.0) / 100.0)
                            .demandLevel(getDemandLevel(demandScore))
                            .averageBookings(Math.round(avgBookings * 100.0) / 100.0)
                            .build();
                })
                .toList();

        // Calculate day-of-week demand
        Map<String, Double> dayOfWeekDemand = new LinkedHashMap<>();
        for (int d = 1; d <= 7; d++) {
            List<Long> counts = dayData.getOrDefault(d, List.of(0L));
            double avg = counts.stream().mapToLong(Long::longValue).average().orElse(0.0);
            dayOfWeekDemand.put(DAY_NAMES[d - 1], Math.round(avg * 100.0) / 100.0);
        }

        double overallAvg = hourlyForecast.stream()
                .mapToDouble(HourlyDemand::getDemandScore)
                .average()
                .orElse(0.0);

        // Get AI insight
        String aiInsight = generateAiInsight(station.getName(), hourlyForecast, dayOfWeekDemand);

        return DemandForecastResponse.builder()
                .stationId(stationId)
                .stationName(station.getName())
                .overallDemandLevel(getDemandLevel(overallAvg))
                .averageOccupancyRate(Math.round(overallAvg * 100.0) / 100.0)
                .hourlyForecast(hourlyForecast)
                .dayOfWeekDemand(dayOfWeekDemand)
                .aiInsight(aiInsight)
                .build();
    }

    public DemandForecastResponse getHourlyForecast(Long stationId) {
        return getForecast(stationId);
    }

    public double getDemandScoreForTime(Long stationId, LocalDateTime dateTime) {
        DemandForecastResponse forecast = getForecast(stationId);
        int hour = dateTime.getHour();

        return forecast.getHourlyForecast().stream()
                .filter(h -> h.getHour() == hour)
                .findFirst()
                .map(HourlyDemand::getDemandScore)
                .orElse(0.0);
    }

    private String getDemandLevel(double score) {
        if (score >= 0.8) return "VERY_HIGH";
        if (score >= 0.6) return "HIGH";
        if (score >= 0.4) return "MODERATE";
        if (score >= 0.2) return "LOW";
        return "VERY_LOW";
    }

    private String generateAiInsight(String stationName, List<HourlyDemand> hourly, Map<String, Double> daily) {
        if (!aiEnabled) {
            return "AI insight unavailable — OpenAI API key not configured.";
        }
        try {
            String peakHours = hourly.stream()
                    .filter(h -> h.getDemandScore() >= 0.6)
                    .map(h -> String.format("%d:00", h.getHour()))
                    .collect(Collectors.joining(", "));

            String busiestDays = daily.entrySet().stream()
                    .sorted(Map.Entry.<String, Double>comparingByValue().reversed())
                    .limit(3)
                    .map(e -> String.format("%s (%.1f avg)", e.getKey(), e.getValue()))
                    .collect(Collectors.joining(", "));

            String prompt = String.format("""
                    You are an EV charging demand analyst. Based on the following data for station "%s":

                    Peak hours: %s
                    Busiest days: %s

                    Provide a brief 2-3 sentence insight about the demand patterns and a recommendation \
                    for users on when to visit for the best availability. Be concise and practical.
                    """, stationName,
                    peakHours.isEmpty() ? "No significant peaks detected" : peakHours,
                    busiestDays.isEmpty() ? "No significant data" : busiestDays);

            return chatClientBuilder.build()
                    .prompt()
                    .user(prompt)
                    .call()
                    .content();
        } catch (Exception e) {
            log.warn("Failed to generate AI insight for demand forecast: {}", e.getMessage());
            return "AI insight temporarily unavailable. Check back later for demand analysis.";
        }
    }
}
