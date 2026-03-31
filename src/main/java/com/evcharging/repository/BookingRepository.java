package com.evcharging.repository;

import com.evcharging.entity.Booking;
import com.evcharging.entity.BookingStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Override
    @EntityGraph(attributePaths = {"user", "station", "station.owner", "slot"})
    Optional<Booking> findById(Long id);

    @EntityGraph(attributePaths = {"user", "station", "slot"})
    Page<Booking> findByUserId(Long userId, Pageable pageable);

    @EntityGraph(attributePaths = {"user", "station", "slot"})
    Page<Booking> findByStationId(Long stationId, Pageable pageable);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.slot.id = :slotId " +
           "AND b.status IN ('PENDING', 'CONFIRMED') " +
           "AND b.startTime < :endTime AND b.endTime > :startTime")
    List<Booking> findConflictingBookings(
            @Param("slotId") Long slotId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );

    List<Booking> findByStatusAndEndTimeBefore(BookingStatus status, LocalDateTime dateTime);

    List<Booking> findByStatusAndStartTimeBefore(BookingStatus status, LocalDateTime dateTime);

    // Upcoming bookings whose start time falls within a window (for reminders)
    @Query("SELECT b FROM Booking b WHERE b.status = :status " +
           "AND b.startTime > :now AND b.startTime <= :windowEnd")
    List<Booking> findUpcomingBookings(@Param("status") BookingStatus status,
                                       @Param("now") LocalDateTime now,
                                       @Param("windowEnd") LocalDateTime windowEnd);

    // Analytics: Bookings for a station created after a date
    @Query("SELECT b FROM Booking b WHERE b.station.id = :stationId AND b.createdAt > :since")
    List<Booking> findByStationIdAndCreatedAtAfter(@Param("stationId") Long stationId,
                                                    @Param("since") LocalDateTime since);

    // AI Analytics: Booking patterns by day-of-week and hour for a station
    @Query("SELECT FUNCTION('DAYOFWEEK', b.startTime), FUNCTION('HOUR', b.startTime), COUNT(b) " +
           "FROM Booking b WHERE b.station.id = :stationId AND b.createdAt > :since " +
           "GROUP BY FUNCTION('DAYOFWEEK', b.startTime), FUNCTION('HOUR', b.startTime)")
    List<Object[]> findBookingPatterns(@Param("stationId") Long stationId, @Param("since") LocalDateTime since);

    // AI Analytics: Most visited stations by a user
    @Query("SELECT b.station.id, COUNT(b) as cnt FROM Booking b WHERE b.user.id = :userId " +
           "GROUP BY b.station.id ORDER BY cnt DESC")
    List<Object[]> findMostVisitedStations(@Param("userId") Long userId);

    // AI Analytics: Preferred charger types by a user
    @Query("SELECT b.slot.chargerType, COUNT(b) as cnt FROM Booking b WHERE b.user.id = :userId " +
           "GROUP BY b.slot.chargerType ORDER BY cnt DESC")
    List<Object[]> findPreferredChargerTypes(@Param("userId") Long userId);

    // AI Analytics: Count bookings in a time range for a station
    @Query("SELECT COUNT(b) FROM Booking b WHERE b.station.id = :stationId " +
           "AND b.status IN ('PENDING', 'CONFIRMED') " +
           "AND b.startTime < :endTime AND b.endTime > :startTime")
    Long countActiveBookingsInRange(@Param("stationId") Long stationId,
                                    @Param("startTime") LocalDateTime startTime,
                                    @Param("endTime") LocalDateTime endTime);

    // AI Analytics: Users who booked at same stations as given user
    @Query("SELECT DISTINCT b2.user.id FROM Booking b2 WHERE b2.station.id IN " +
           "(SELECT DISTINCT b.station.id FROM Booking b WHERE b.user.id = :userId) " +
           "AND b2.user.id <> :userId")
    List<Long> findSimilarUsers(@Param("userId") Long userId);

    // AI Analytics: Top stations booked by a set of users (excluding already visited)
    @Query("SELECT b.station.id, COUNT(b) as cnt FROM Booking b WHERE b.user.id IN :userIds " +
           "AND b.station.id NOT IN (SELECT DISTINCT b2.station.id FROM Booking b2 WHERE b2.user.id = :excludeUserId) " +
           "GROUP BY b.station.id ORDER BY cnt DESC")
    List<Object[]> findTopStationsByUsers(@Param("userIds") List<Long> userIds,
                                          @Param("excludeUserId") Long excludeUserId);

    long countByStatus(BookingStatus status);

    @Query("SELECT COALESCE(SUM(b.totalAmount), 0) FROM Booking b WHERE b.status = :status")
    java.math.BigDecimal sumTotalAmountByStatus(@Param("status") BookingStatus status);

    @EntityGraph(attributePaths = {"user", "station", "slot"})
    List<Booking> findByUserIdOrderByCreatedAtDesc(Long userId);

    @EntityGraph(attributePaths = {"user", "station", "slot"})
    List<Booking> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"user", "station", "slot"})
    List<Booking> findByStationIdOrderByCreatedAtDesc(Long stationId);
}
