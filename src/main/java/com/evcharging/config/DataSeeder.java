package com.evcharging.config;

import com.evcharging.entity.*;
import com.evcharging.repository.ChargingSlotRepository;
import com.evcharging.repository.StationRepository;
import com.evcharging.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.List;

@Component
@Profile({"dev", "default"})
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final StationRepository stationRepository;
    private final ChargingSlotRepository slotRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Data already seeded, skipping...");
            return;
        }

        log.info("Seeding initial data...");

        // Create Admin
        User admin = userRepository.save(User.builder()
                .name("Admin User")
                .email("admin@evcharging.com")
                .password(passwordEncoder.encode("admin123"))
                .phone("1234567890")
                .role(Role.ADMIN)
                .build());

        // Create Station Owner
        User owner = userRepository.save(User.builder()
                .name("Station Owner")
                .email("owner@evcharging.com")
                .password(passwordEncoder.encode("owner123"))
                .phone("9876543210")
                .role(Role.STATION_OWNER)
                .build());

        // Create Regular User
        userRepository.save(User.builder()
                .name("John Doe")
                .email("user@evcharging.com")
                .password(passwordEncoder.encode("user123"))
                .phone("5551234567")
                .role(Role.USER)
                .build());

        // Create Stations
        Station station1 = stationRepository.save(Station.builder()
                .name("Downtown EV Hub")
                .address("123 Main Street, Downtown")
                .latitude(40.7128)
                .longitude(-74.0060)
                .amenities("WiFi, Restroom, Coffee Shop")
                .openingTime(LocalTime.of(6, 0))
                .closingTime(LocalTime.of(23, 0))
                .owner(owner)
                .build());

        Station station2 = stationRepository.save(Station.builder()
                .name("Green Energy Station")
                .address("456 Oak Avenue, Midtown")
                .latitude(40.7589)
                .longitude(-73.9851)
                .amenities("WiFi, Parking, Lounge")
                .openingTime(LocalTime.of(0, 0))
                .closingTime(LocalTime.of(23, 59))
                .owner(owner)
                .build());

        Station station3 = stationRepository.save(Station.builder()
                .name("Solar Power Charge Point")
                .address("789 Elm Boulevard, Uptown")
                .latitude(40.7831)
                .longitude(-73.9712)
                .amenities("Solar Powered, Restroom")
                .openingTime(LocalTime.of(7, 0))
                .closingTime(LocalTime.of(22, 0))
                .owner(owner)
                .build());

        // Create Charging Slots
        List<ChargingSlot> slots = List.of(
                ChargingSlot.builder().slotNumber("S1-01").chargerType(ChargerType.DC_FAST).pricePerHour(new BigDecimal("15.00")).station(station1).build(),
                ChargingSlot.builder().slotNumber("S1-02").chargerType(ChargerType.DC_FAST).pricePerHour(new BigDecimal("15.00")).station(station1).build(),
                ChargingSlot.builder().slotNumber("S1-03").chargerType(ChargerType.AC_FAST).pricePerHour(new BigDecimal("10.00")).station(station1).build(),
                ChargingSlot.builder().slotNumber("S1-04").chargerType(ChargerType.AC_SLOW).pricePerHour(new BigDecimal("5.00")).station(station1).build(),

                ChargingSlot.builder().slotNumber("S2-01").chargerType(ChargerType.DC_FAST).pricePerHour(new BigDecimal("18.00")).station(station2).build(),
                ChargingSlot.builder().slotNumber("S2-02").chargerType(ChargerType.AC_FAST).pricePerHour(new BigDecimal("12.00")).station(station2).build(),
                ChargingSlot.builder().slotNumber("S2-03").chargerType(ChargerType.AC_FAST).pricePerHour(new BigDecimal("12.00")).station(station2).build(),

                ChargingSlot.builder().slotNumber("S3-01").chargerType(ChargerType.DC_FAST).pricePerHour(new BigDecimal("14.00")).station(station3).build(),
                ChargingSlot.builder().slotNumber("S3-02").chargerType(ChargerType.AC_SLOW).pricePerHour(new BigDecimal("6.00")).station(station3).build()
        );

        slotRepository.saveAll(slots);

        log.info("Data seeding completed! Created 3 users, 3 stations, 9 charging slots.");
        log.debug("Seeded users: admin@evcharging.com, owner@evcharging.com, user@evcharging.com");
    }
}
