package com.evcharging.service;

import com.evcharging.dto.request.BookingRequest;
import com.evcharging.dto.response.BookingResponse;
import com.evcharging.entity.*;
import com.evcharging.exception.BadRequestException;
import com.evcharging.exception.UnauthorizedException;
import com.evcharging.repository.BookingRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;
    @Mock
    private StationService stationService;
    @Mock
    private SlotService slotService;

    @InjectMocks
    private BookingService bookingService;

    private User testUser;
    private User ownerUser;
    private Station testStation;
    private ChargingSlot testSlot;
    private BookingRequest bookingRequest;

    @BeforeEach
    void setUp() {
        testUser = User.builder().name("Test User").email("user@test.com").role(Role.USER).build();
        testUser.setId(1L);

        ownerUser = User.builder().name("Owner").email("owner@test.com").role(Role.STATION_OWNER).build();
        ownerUser.setId(2L);

        testStation = Station.builder()
                .name("Test Station")
                .address("123 Test St")
                .latitude(40.0)
                .longitude(-74.0)
                .openingTime(LocalTime.of(6, 0))
                .closingTime(LocalTime.of(23, 0))
                .owner(ownerUser)
                .build();
        testStation.setId(1L);

        testSlot = ChargingSlot.builder()
                .slotNumber("S1-01")
                .chargerType(ChargerType.DC_FAST)
                .pricePerHour(new BigDecimal("15.00"))
                .status(SlotStatus.AVAILABLE)
                .station(testStation)
                .build();
        testSlot.setId(1L);

        bookingRequest = BookingRequest.builder()
                .stationId(1L)
                .slotId(1L)
                .startTime(LocalDateTime.now().plusHours(1).withMinute(0))
                .endTime(LocalDateTime.now().plusHours(3).withMinute(0))
                .build();
    }

    @Test
    void createBooking_Success() {
        when(stationService.getStationEntity(1L)).thenReturn(testStation);
        when(slotService.getSlotEntity(1L)).thenReturn(testSlot);
        when(bookingRepository.findConflictingBookings(anyLong(), any(), any()))
                .thenReturn(Collections.emptyList());
        when(bookingRepository.save(any(Booking.class))).thenAnswer(invocation -> {
            Booking b = invocation.getArgument(0);
            b.setId(1L);
            return b;
        });

        BookingResponse response = bookingService.createBooking(bookingRequest, testUser);

        assertThat(response).isNotNull();
        assertThat(response.getStatus()).isEqualTo(BookingStatus.PENDING);
        verify(slotService).updateSlotStatus(1L, SlotStatus.OCCUPIED);
    }

    @Test
    void createBooking_EndTimeBeforeStartTime_ThrowsException() {
        BookingRequest badRequest = BookingRequest.builder()
                .stationId(1L)
                .slotId(1L)
                .startTime(LocalDateTime.now().plusHours(3))
                .endTime(LocalDateTime.now().plusHours(1))
                .build();

        assertThatThrownBy(() -> bookingService.createBooking(badRequest, testUser))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("End time must be after start time");
    }

    @Test
    void createBooking_TooShort_ThrowsException() {
        BookingRequest shortRequest = BookingRequest.builder()
                .stationId(1L)
                .slotId(1L)
                .startTime(LocalDateTime.now().plusHours(1))
                .endTime(LocalDateTime.now().plusHours(1).plusMinutes(15))
                .build();

        assertThatThrownBy(() -> bookingService.createBooking(shortRequest, testUser))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Booking must be at least 30 minutes");
    }

    @Test
    void createBooking_SlotUnderMaintenance_ThrowsException() {
        testSlot.setStatus(SlotStatus.MAINTENANCE);
        when(stationService.getStationEntity(1L)).thenReturn(testStation);
        when(slotService.getSlotEntity(1L)).thenReturn(testSlot);

        assertThatThrownBy(() -> bookingService.createBooking(bookingRequest, testUser))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Slot is currently under maintenance");
    }

    @Test
    void createBooking_ConflictingBooking_ThrowsException() {
        when(stationService.getStationEntity(1L)).thenReturn(testStation);
        when(slotService.getSlotEntity(1L)).thenReturn(testSlot);
        when(bookingRepository.findConflictingBookings(anyLong(), any(), any()))
                .thenReturn(List.of(new Booking()));

        assertThatThrownBy(() -> bookingService.createBooking(bookingRequest, testUser))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Slot is already booked for the selected time period");
    }

    @Test
    void cancelBooking_Success() {
        Booking booking = Booking.builder()
                .user(testUser)
                .station(testStation)
                .slot(testSlot)
                .startTime(LocalDateTime.now().plusHours(1))
                .endTime(LocalDateTime.now().plusHours(3))
                .totalAmount(new BigDecimal("30.00"))
                .status(BookingStatus.PENDING)
                .build();
        booking.setId(1L);

        when(bookingRepository.findById(1L)).thenReturn(Optional.of(booking));
        when(bookingRepository.save(any(Booking.class))).thenReturn(booking);

        BookingResponse response = bookingService.cancelBooking(1L, testUser);

        assertThat(response.getStatus()).isEqualTo(BookingStatus.CANCELLED);
        verify(slotService).updateSlotStatus(1L, SlotStatus.AVAILABLE);
    }

    @Test
    void cancelBooking_NotOwner_ThrowsException() {
        User otherUser = User.builder().name("Other").email("other@test.com").role(Role.USER).build();
        otherUser.setId(99L);

        Booking booking = Booking.builder()
                .user(testUser)
                .station(testStation)
                .slot(testSlot)
                .status(BookingStatus.PENDING)
                .build();
        booking.setId(1L);

        when(bookingRepository.findById(1L)).thenReturn(Optional.of(booking));

        assertThatThrownBy(() -> bookingService.cancelBooking(1L, otherUser))
                .isInstanceOf(UnauthorizedException.class);
    }

    @Test
    void completeBooking_Success() {
        Booking booking = Booking.builder()
                .user(testUser)
                .station(testStation)
                .slot(testSlot)
                .startTime(LocalDateTime.now().minusHours(2))
                .endTime(LocalDateTime.now().minusHours(1))
                .totalAmount(new BigDecimal("15.00"))
                .status(BookingStatus.CONFIRMED)
                .build();
        booking.setId(1L);

        when(bookingRepository.findById(1L)).thenReturn(Optional.of(booking));
        when(bookingRepository.save(any(Booking.class))).thenReturn(booking);

        BookingResponse response = bookingService.completeBooking(1L, ownerUser);

        assertThat(response.getStatus()).isEqualTo(BookingStatus.COMPLETED);
        verify(slotService).updateSlotStatus(1L, SlotStatus.AVAILABLE);
    }
}
