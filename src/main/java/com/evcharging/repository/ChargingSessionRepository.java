package com.evcharging.repository;

import com.evcharging.entity.ChargingSession;
import com.evcharging.entity.SessionStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ChargingSessionRepository extends JpaRepository<ChargingSession, Long> {
    @EntityGraph(attributePaths = {"booking", "slot", "station"})
    Optional<ChargingSession> findByBookingId(Long bookingId);

    @EntityGraph(attributePaths = {"booking", "slot", "station"})
    List<ChargingSession> findByUserIdAndStatus(Long userId, SessionStatus status);

    Optional<ChargingSession> findBySlotIdAndStatus(Long slotId, SessionStatus status);

    @EntityGraph(attributePaths = {"slot", "station"})
    List<ChargingSession> findByStatus(SessionStatus status);
}
