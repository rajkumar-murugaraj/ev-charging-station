package com.evcharging.repository;

import com.evcharging.entity.PriceHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface PriceHistoryRepository extends JpaRepository<PriceHistory, Long> {
    List<PriceHistory> findByStationIdAndRecordedAtAfterOrderByRecordedAtAsc(Long stationId, LocalDateTime after);

    List<PriceHistory> findBySlotIdAndRecordedAtAfterOrderByRecordedAtAsc(Long slotId, LocalDateTime after);
}
