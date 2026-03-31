package com.evcharging.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "vehicles")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Vehicle extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String model;

    private Double batteryCapacityKwh;

    @Enumerated(EnumType.STRING)
    private ChargerType connectorType;

    private Double consumptionPerKm;

    private String licensePlate;

    @Column(nullable = false)
    @Builder.Default
    private Boolean isDefault = false;
}
