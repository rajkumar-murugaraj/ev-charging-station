package com.evcharging.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecommendationResponse {

    private List<StationRecommendation> recommendations;
    private String aiInsight;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StationRecommendation {
        private Long stationId;
        private String stationName;
        private String address;
        private Double latitude;
        private Double longitude;
        private Double averageRating;
        private Integer availableSlots;
        private Double score;
        private String reason;
    }
}
