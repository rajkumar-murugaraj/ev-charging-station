package com.evcharging.repository;

import com.evcharging.entity.ChargingSlot;
import com.evcharging.entity.SlotStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChargingSlotRepository extends JpaRepository<ChargingSlot, Long> {

    List<ChargingSlot> findByStationId(Long stationId);

    List<ChargingSlot> findByStationIdAndStatus(Long stationId, SlotStatus status);

    boolean existsByStationIdAndSlotNumber(Long stationId, String slotNumber);

    long countByStatus(SlotStatus status);
}
