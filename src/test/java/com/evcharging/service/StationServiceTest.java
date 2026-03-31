package com.evcharging.service;

import com.evcharging.dto.request.StationRequest;
import com.evcharging.dto.response.StationResponse;
import com.evcharging.entity.Role;
import com.evcharging.entity.Station;
import com.evcharging.entity.User;
import com.evcharging.exception.BadRequestException;
import com.evcharging.exception.ResourceNotFoundException;
import com.evcharging.exception.UnauthorizedException;
import com.evcharging.repository.StationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StationServiceTest {

    @Mock
    private StationRepository stationRepository;

    @InjectMocks
    private StationService stationService;

    private User ownerUser;
    private Station testStation;
    private StationRequest stationRequest;

    @BeforeEach
    void setUp() {
        ownerUser = User.builder().name("Owner").email("owner@test.com").role(Role.STATION_OWNER).build();
        ownerUser.setId(1L);

        testStation = Station.builder()
                .name("Test Station")
                .address("123 Test St")
                .latitude(40.7128)
                .longitude(-74.0060)
                .openingTime(LocalTime.of(6, 0))
                .closingTime(LocalTime.of(23, 0))
                .owner(ownerUser)
                .slots(new ArrayList<>())
                .build();
        testStation.setId(1L);

        stationRequest = StationRequest.builder()
                .name("Test Station")
                .address("123 Test St")
                .latitude(40.7128)
                .longitude(-74.0060)
                .openingTime(LocalTime.of(6, 0))
                .closingTime(LocalTime.of(23, 0))
                .build();
    }

    @Test
    void createStation_Success() {
        when(stationRepository.save(any(Station.class))).thenReturn(testStation);

        StationResponse response = stationService.createStation(stationRequest, ownerUser);

        assertThat(response.getName()).isEqualTo("Test Station");
        assertThat(response.getOwnerId()).isEqualTo(1L);
        verify(stationRepository).save(any(Station.class));
    }

    @Test
    void getStationById_Success() {
        when(stationRepository.findById(1L)).thenReturn(Optional.of(testStation));

        StationResponse response = stationService.getStationById(1L);

        assertThat(response.getName()).isEqualTo("Test Station");
        assertThat(response.getLatitude()).isEqualTo(40.7128);
    }

    @Test
    void getStationById_NotFound_ThrowsException() {
        when(stationRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> stationService.getStationById(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void updateStation_NotOwner_ThrowsException() {
        User otherUser = User.builder().name("Other").email("other@test.com").role(Role.STATION_OWNER).build();
        otherUser.setId(99L);

        when(stationRepository.findById(1L)).thenReturn(Optional.of(testStation));

        assertThatThrownBy(() -> stationService.updateStation(1L, stationRequest, otherUser))
                .isInstanceOf(UnauthorizedException.class);
    }

    @Test
    void deleteStation_AsAdmin_Success() {
        User admin = User.builder().name("Admin").email("admin@test.com").role(Role.ADMIN).build();
        admin.setId(99L);

        when(stationRepository.findById(1L)).thenReturn(Optional.of(testStation));

        stationService.deleteStation(1L, admin);

        verify(stationRepository).delete(testStation);
    }

    @Test
    void findNearbyStations_InvalidCoords_ThrowsException() {
        assertThatThrownBy(() -> stationService.findNearbyStations(999.0, -74.0, 10.0))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Invalid coordinates");
    }
}
