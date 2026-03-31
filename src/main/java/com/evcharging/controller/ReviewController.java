package com.evcharging.controller;

import com.evcharging.dto.request.ReviewRequest;
import com.evcharging.dto.response.ReviewResponse;
import com.evcharging.entity.User;
import com.evcharging.service.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/stations/{stationId}/reviews")
@RequiredArgsConstructor
@Tag(name = "Reviews", description = "Station reviews and ratings")
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Add a review for a station")
    public ResponseEntity<ReviewResponse> createReview(
            @PathVariable Long stationId,
            @Valid @RequestBody ReviewRequest request,
            @AuthenticationPrincipal User user) {
        return new ResponseEntity<>(reviewService.createReview(stationId, request, user), HttpStatus.CREATED);
    }

    @GetMapping
    @Operation(summary = "Get all reviews for a station")
    public ResponseEntity<Page<ReviewResponse>> getReviews(
            @PathVariable Long stationId,
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(reviewService.getReviewsByStation(stationId, pageable));
    }

    @PutMapping("/{reviewId}")
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "Update a review")
    public ResponseEntity<ReviewResponse> updateReview(
            @PathVariable Long stationId,
            @PathVariable Long reviewId,
            @Valid @RequestBody ReviewRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(reviewService.updateReview(stationId, reviewId, request, user));
    }

    @DeleteMapping("/{reviewId}")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    @Operation(summary = "Delete a review")
    public ResponseEntity<Void> deleteReview(
            @PathVariable Long stationId,
            @PathVariable Long reviewId,
            @AuthenticationPrincipal User user) {
        reviewService.deleteReview(stationId, reviewId, user);
        return ResponseEntity.noContent().build();
    }
}
