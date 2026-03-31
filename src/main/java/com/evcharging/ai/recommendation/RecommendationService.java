package com.evcharging.ai.recommendation;

import com.evcharging.dto.response.RecommendationResponse;
import com.evcharging.dto.response.RecommendationResponse.StationRecommendation;
import com.evcharging.entity.ChargerType;
import com.evcharging.entity.SlotStatus;
import com.evcharging.entity.Station;
import com.evcharging.entity.User;
import com.evcharging.repository.BookingRepository;
import com.evcharging.repository.StationRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@Slf4j
public class RecommendationService {

    private final BookingRepository bookingRepository;
    private final StationRepository stationRepository;
    private final ChatClient.Builder chatClientBuilder;
    private final boolean aiEnabled;

    public RecommendationService(BookingRepository bookingRepository, StationRepository stationRepository,
                                 ChatClient.Builder chatClientBuilder,
                                 @Value("${spring.ai.openai.api-key:}") String apiKey) {
        this.bookingRepository = bookingRepository;
        this.stationRepository = stationRepository;
        this.chatClientBuilder = chatClientBuilder;
        this.aiEnabled = apiKey != null && !apiKey.isBlank() && !apiKey.startsWith("sk-placeholder");
    }

    private static final int MAX_RECOMMENDATIONS = 10;

    public RecommendationResponse getRecommendations(User user, Double latitude, Double longitude) {
        // 1. Get user's booking history data
        List<Object[]> visitedStations = bookingRepository.findMostVisitedStations(user.getId());
        List<Object[]> preferredChargerTypes = bookingRepository.findPreferredChargerTypes(user.getId());

        Set<Long> visitedStationIds = visitedStations.stream()
                .map(row -> ((Number) row[0]).longValue())
                .collect(Collectors.toSet());

        List<ChargerType> preferredTypes = preferredChargerTypes.stream()
                .map(row -> (ChargerType) row[0])
                .toList();

        // 2. Get candidate stations
        List<Station> candidates;
        if (latitude != null && longitude != null) {
            List<Long> nearbyIds = stationRepository.findNearbyStationIds(latitude, longitude, 50.0);
            candidates = nearbyIds.isEmpty() ? List.of() : stationRepository.findAllByIdWithGraph(nearbyIds);
        } else {
            candidates = stationRepository.findAll(PageRequest.of(0, 50)).getContent();
        }

        // 3. Content-based scoring
        List<ScoredStation> scoredStations = candidates.stream()
                .map(station -> scoreStation(station, visitedStationIds, preferredTypes, latitude, longitude))
                .sorted(Comparator.comparingDouble(ScoredStation::score).reversed())
                .limit(MAX_RECOMMENDATIONS)
                .toList();

        // 4. Collaborative filtering boost
        List<Long> similarUsers = bookingRepository.findSimilarUsers(user.getId());
        if (!similarUsers.isEmpty()) {
            List<Long> limitedUsers = similarUsers.subList(0, Math.min(similarUsers.size(), 20));
            List<Object[]> collaborativeStations = bookingRepository.findTopStationsByUsers(limitedUsers, user.getId());

            Set<Long> collaborativeIds = collaborativeStations.stream()
                    .map(row -> ((Number) row[0]).longValue())
                    .collect(Collectors.toSet());

            scoredStations = scoredStations.stream()
                    .map(ss -> {
                        if (collaborativeIds.contains(ss.station().getId())) {
                            return new ScoredStation(ss.station(), ss.score() * 1.2, ss.reason() + " Popular with similar users.");
                        }
                        return ss;
                    })
                    .sorted(Comparator.comparingDouble(ScoredStation::score).reversed())
                    .toList();
        }

        // 5. Build response
        List<StationRecommendation> recommendations = scoredStations.stream()
                .map(ss -> {
                    Station s = ss.station();
                    long available = s.getSlots() != null
                            ? s.getSlots().stream().filter(slot -> slot.getStatus() == SlotStatus.AVAILABLE).count()
                            : 0;
                    return StationRecommendation.builder()
                            .stationId(s.getId())
                            .stationName(s.getName())
                            .address(s.getAddress())
                            .latitude(s.getLatitude())
                            .longitude(s.getLongitude())
                            .averageRating(s.getAverageRating())
                            .availableSlots((int) available)
                            .score(Math.round(ss.score() * 100.0) / 100.0)
                            .reason(ss.reason())
                            .build();
                })
                .toList();

        // 6. Generate AI insight
        String aiInsight = generateAiInsight(user.getName(), recommendations);

        return RecommendationResponse.builder()
                .recommendations(recommendations)
                .aiInsight(aiInsight)
                .build();
    }

    private ScoredStation scoreStation(Station station, Set<Long> visitedIds,
                                        List<ChargerType> preferredTypes,
                                        Double userLat, Double userLng) {
        double score = 0.0;
        StringBuilder reason = new StringBuilder();

        // Rating score (0-25 points)
        if (station.getAverageRating() != null && station.getAverageRating() > 0) {
            score += station.getAverageRating() * 5.0;
            if (station.getAverageRating() >= 4.0) {
                reason.append("Highly rated. ");
            }
        }

        // Available slots score (0-20 points)
        if (station.getSlots() != null) {
            long available = station.getSlots().stream()
                    .filter(s -> s.getStatus() == SlotStatus.AVAILABLE).count();
            score += Math.min(20, available * 5.0);
            if (available > 0) {
                reason.append(String.format("%d slots available. ", available));
            }
        }

        // Charger type preference match (0-20 points)
        if (!preferredTypes.isEmpty() && station.getSlots() != null) {
            boolean hasPreferred = station.getSlots().stream()
                    .anyMatch(slot -> preferredTypes.contains(slot.getChargerType()));
            if (hasPreferred) {
                score += 20.0;
                reason.append("Has your preferred charger type. ");
            }
        }

        // Previously visited bonus (15 points)
        if (visitedIds.contains(station.getId())) {
            score += 15.0;
            reason.append("You've charged here before. ");
        }

        // Distance score (0-20 points) — closer is better
        if (userLat != null && userLng != null) {
            double distance = haversineDistance(userLat, userLng, station.getLatitude(), station.getLongitude());
            double distanceScore = Math.max(0, 20 - (distance * 2));
            score += distanceScore;
            if (distance <= 5.0) {
                reason.append(String.format("Only %.1f km away. ", distance));
            }
        }

        return new ScoredStation(station, score, reason.toString().trim());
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

    private String generateAiInsight(String userName, List<StationRecommendation> recommendations) {
        if (recommendations.isEmpty()) {
            return "No recommendations available yet. Start booking to get personalized suggestions!";
        }
        if (!aiEnabled) {
            return "Here are your personalized station recommendations based on your booking history and preferences.";
        }
        try {

            String topStations = recommendations.stream()
                    .limit(3)
                    .map(r -> String.format("%s (rating: %.1f, %d available)",
                            r.getStationName(), r.getAverageRating() != null ? r.getAverageRating() : 0.0, r.getAvailableSlots()))
                    .collect(Collectors.joining(", "));

            String prompt = String.format("""
                    You are a helpful EV charging assistant. Generate a brief personalized 2-3 sentence \
                    recommendation message for user "%s" based on these top station picks: %s.
                    Be friendly, concise, and mention why these stations might be a good fit. \
                    Focus on practical benefits like availability, ratings, or convenience.
                    """, userName, topStations);

            return chatClientBuilder.build()
                    .prompt()
                    .user(prompt)
                    .call()
                    .content();
        } catch (Exception e) {
            log.warn("Failed to generate AI insight for recommendations: {}", e.getMessage());
            return "Here are your personalized station recommendations based on your booking history and preferences.";
        }
    }

    private record ScoredStation(Station station, double score, String reason) {}
}
