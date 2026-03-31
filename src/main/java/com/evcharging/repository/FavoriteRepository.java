package com.evcharging.repository;

import com.evcharging.entity.Favorite;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    @EntityGraph(attributePaths = {"station", "station.slots"})
    Page<Favorite> findByUserId(Long userId, Pageable pageable);

    Optional<Favorite> findByUserIdAndStationId(Long userId, Long stationId);

    boolean existsByUserIdAndStationId(Long userId, Long stationId);

    void deleteByUserIdAndStationId(Long userId, Long stationId);

    List<Favorite> findByStationIdAndNotifyOnAvailableTrue(Long stationId);
}
