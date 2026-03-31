package com.evcharging.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "charging_sessions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ChargingSession extends BaseEntity {
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false, unique = true)
    private Booking booking;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "slot_id", nullable = false)
    private ChargingSlot slot;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "station_id", nullable = false)
    private Station station;

    private Double startBatteryPercent;
    private Double currentBatteryPercent;

    @Builder.Default
    private Double targetBatteryPercent = 80.0;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private SessionStatus status = SessionStatus.CHARGING;

    @Builder.Default
    private Double energyDeliveredKwh = 0.0;

    @Column(precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal costAccumulated = BigDecimal.ZERO;

    private LocalDateTime startedAt;
    private LocalDateTime endedAt;
}
