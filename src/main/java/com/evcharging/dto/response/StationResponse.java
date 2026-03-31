package com.evcharging.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalTime;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StationResponse {

    private Long id;
    private String name;
    private String address;
    private Double latitude;
    private Double longitude;
    private String amenities;
    private LocalTime openingTime;
    private LocalTime closingTime;
    private Double averageRating;
    private Integer totalReviews;
    private Long ownerId;
    private String ownerName;
    private Integer totalSlots;
    private Integer availableSlots;
    private List<SlotResponse> slots;
    private LocalDateTime createdAt;
}
