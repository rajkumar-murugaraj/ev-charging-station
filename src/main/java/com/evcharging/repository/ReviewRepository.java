package com.evcharging.repository;

import com.evcharging.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    Page<Review> findByStationId(Long stationId, Pageable pageable);

    Optional<Review> findByUserIdAndStationId(Long userId, Long stationId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.station.id = :stationId")
    Double getAverageRatingByStationId(@Param("stationId") Long stationId);

    @Query("SELECT COUNT(r) FROM Review r WHERE r.station.id = :stationId")
    Integer getReviewCountByStationId(@Param("stationId") Long stationId);
}
