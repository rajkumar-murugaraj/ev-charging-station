package com.evcharging.service;

import com.evcharging.dto.request.ReviewRequest;
import com.evcharging.dto.response.ReviewResponse;
import com.evcharging.entity.Review;
import com.evcharging.entity.Station;
import com.evcharging.entity.User;
import com.evcharging.exception.BadRequestException;
import com.evcharging.exception.ResourceNotFoundException;
import com.evcharging.exception.UnauthorizedException;
import com.evcharging.repository.ReviewRepository;
import com.evcharging.repository.StationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final StationRepository stationRepository;
    private final StationService stationService;

    @Transactional
    public ReviewResponse createReview(Long stationId, ReviewRequest request, User user) {
        Station station = stationService.getStationEntity(stationId);

        if (reviewRepository.findByUserIdAndStationId(user.getId(), stationId).isPresent()) {
            throw new BadRequestException("You have already reviewed this station");
        }

        Review review = Review.builder()
                .user(user)
                .station(station)
                .rating(request.getRating())
                .comment(request.getComment())
                .build();

        review = reviewRepository.save(review);
        updateStationRating(stationId);

        return mapToResponse(review);
    }

    public Page<ReviewResponse> getReviewsByStation(Long stationId, Pageable pageable) {
        return reviewRepository.findByStationId(stationId, pageable).map(this::mapToResponse);
    }

    @Transactional
    public ReviewResponse updateReview(Long stationId, Long reviewId, ReviewRequest request, User user) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", "id", reviewId));

        if (!review.getUser().getId().equals(user.getId())) {
            throw new UnauthorizedException("You can only update your own reviews");
        }

        review.setRating(request.getRating());
        review.setComment(request.getComment());
        review = reviewRepository.save(review);
        updateStationRating(stationId);

        return mapToResponse(review);
    }

    @Transactional
    public void deleteReview(Long stationId, Long reviewId, User user) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", "id", reviewId));

        if (!review.getUser().getId().equals(user.getId())
                && !user.getRole().name().equals("ADMIN")) {
            throw new UnauthorizedException("You can only delete your own reviews");
        }

        reviewRepository.delete(review);
        updateStationRating(stationId);
    }

    private void updateStationRating(Long stationId) {
        Double avgRating = reviewRepository.getAverageRatingByStationId(stationId);
        Integer reviewCount = reviewRepository.getReviewCountByStationId(stationId);

        Station station = stationService.getStationEntity(stationId);
        station.setAverageRating(avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 0.0);
        station.setTotalReviews(reviewCount != null ? reviewCount : 0);
        stationRepository.save(station);
    }

    private ReviewResponse mapToResponse(Review review) {
        return ReviewResponse.builder()
                .id(review.getId())
                .userId(review.getUser().getId())
                .userName(review.getUser().getName())
                .stationId(review.getStation().getId())
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .build();
    }
}
