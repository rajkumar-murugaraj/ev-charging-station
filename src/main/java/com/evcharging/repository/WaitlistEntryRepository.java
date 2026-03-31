package com.evcharging.repository;

import com.evcharging.entity.ChargerType;
import com.evcharging.entity.WaitlistEntry;
import com.evcharging.entity.WaitlistStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WaitlistEntryRepository extends JpaRepository<WaitlistEntry, Long> {
    @EntityGraph(attributePaths = {"station"})
    List<WaitlistEntry> findByUserIdAndStatus(Long userId, WaitlistStatus status);

    List<WaitlistEntry> findByStationIdAndStatusOrderByCreatedAtAsc(Long stationId, WaitlistStatus status);

    List<WaitlistEntry> findByStationIdAndChargerTypeAndStatusOrderByCreatedAtAsc(Long stationId, ChargerType chargerType, WaitlistStatus status);

    long countByStationIdAndStatus(Long stationId, WaitlistStatus status);

    boolean existsByUserIdAndStationIdAndStatus(Long userId, Long stationId, WaitlistStatus status);
}
