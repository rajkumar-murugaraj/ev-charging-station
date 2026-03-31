package com.evcharging.service;

import com.evcharging.ai.pricing.DynamicPricingService;
import com.evcharging.dto.request.BookingRequest;
import com.evcharging.dto.response.BookingResponse;
import com.evcharging.entity.*;
import com.evcharging.exception.BadRequestException;
import com.evcharging.exception.ResourceNotFoundException;
import com.evcharging.exception.UnauthorizedException;
import com.evcharging.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class BookingService {

    private final BookingRepository bookingRepository;
    private final StationService stationService;
    private final SlotService slotService;
    private final DynamicPricingService dynamicPricingService;

    @Transactional
    public BookingResponse createBooking(BookingRequest request, User user) {
        if (request.getEndTime().isBefore(request.getStartTime()) ||
            request.getEndTime().isEqual(request.getStartTime())) {
            throw new BadRequestException("End time must be after start time");
        }

        long minutes = Duration.between(request.getStartTime(), request.getEndTime()).toMinutes();
        if (minutes < 30) {
            throw new BadRequestException("Booking must be at least 30 minutes");
        }

        Station station = stationService.getStationEntity(request.getStationId());
        ChargingSlot slot = slotService.getSlotEntity(request.getSlotId());

        if (!slot.getStation().getId().equals(station.getId())) {
            throw new BadRequestException("Slot does not belong to the specified station");
        }

        if (slot.getStatus() == SlotStatus.MAINTENANCE) {
            throw new BadRequestException("Slot is currently under maintenance");
        }

        // Validate booking falls within station operating hours
        validateOperatingHours(station, request);

        List<Booking> conflicts = bookingRepository.findConflictingBookings(
                slot.getId(), request.getStartTime(), request.getEndTime());

        if (!conflicts.isEmpty()) {
            throw new BadRequestException("Slot is already booked for the selected time period");
        }

        // Use AI dynamic pricing instead of static price
        BigDecimal dynamicPrice = dynamicPricingService.calculatePrice(slot, request.getStartTime());
        log.info("Dynamic pricing applied for slot {}: base={}, dynamic={}",
                slot.getId(), slot.getPricePerHour(), dynamicPrice);

        BigDecimal totalAmount = dynamicPrice
                .multiply(BigDecimal.valueOf(minutes))
                .divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP);

        Booking booking = Booking.builder()
                .user(user)
                .station(station)
                .slot(slot)
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .totalAmount(totalAmount)
                .status(BookingStatus.PENDING)
                .build();

        booking = bookingRepository.save(booking);

        slotService.updateSlotStatus(slot.getId(), SlotStatus.OCCUPIED);

        return mapToResponse(booking);
    }

    public Page<BookingResponse> getUserBookings(Long userId, Pageable pageable) {
        return bookingRepository.findByUserId(userId, pageable).map(this::mapToResponse);
    }

    public BookingResponse getBookingById(Long id, User user) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", id));

        if (!booking.getUser().getId().equals(user.getId())
                && !booking.getStation().getOwner().getId().equals(user.getId())) {
            throw new UnauthorizedException("You don't have access to this booking");
        }

        return mapToResponse(booking);
    }

    @Transactional
    public BookingResponse cancelBooking(Long id, User user) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", id));

        if (!booking.getUser().getId().equals(user.getId())) {
            throw new UnauthorizedException("You can only cancel your own bookings");
        }

        if (booking.getStatus() == BookingStatus.CANCELLED
                || booking.getStatus() == BookingStatus.COMPLETED) {
            throw new BadRequestException("Booking cannot be cancelled in its current state");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        slotService.updateSlotStatus(booking.getSlot().getId(), SlotStatus.AVAILABLE);

        return mapToResponse(booking);
    }

    @Transactional
    public BookingResponse completeBooking(Long id, User user) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", id));

        boolean isOwner = booking.getStation().getOwner().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == Role.ADMIN;

        if (!isOwner && !isAdmin) {
            throw new UnauthorizedException("Only station owner or admin can complete bookings");
        }

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new BadRequestException("Only confirmed bookings can be completed");
        }

        booking.setStatus(BookingStatus.COMPLETED);
        bookingRepository.save(booking);

        slotService.updateSlotStatus(booking.getSlot().getId(), SlotStatus.AVAILABLE);

        return mapToResponse(booking);
    }

    public Page<BookingResponse> getStationBookings(Long stationId, User owner, Pageable pageable) {
        Station station = stationService.getStationEntity(stationId);
        if (!station.getOwner().getId().equals(owner.getId())) {
            throw new UnauthorizedException("You can only view bookings for your own stations");
        }
        return bookingRepository.findByStationId(stationId, pageable).map(this::mapToResponse);
    }

    public Booking getBookingEntity(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", id));
    }

    @Transactional
    public void confirmBooking(Long bookingId) {
        Booking booking = getBookingEntity(bookingId);
        booking.setStatus(BookingStatus.CONFIRMED);
        bookingRepository.save(booking);
    }

    @Transactional
    public void failBooking(Long bookingId) {
        Booking booking = getBookingEntity(bookingId);
        if (booking.getStatus() == BookingStatus.PENDING) {
            booking.setStatus(BookingStatus.CANCELLED);
            bookingRepository.save(booking);
            slotService.updateSlotStatus(booking.getSlot().getId(), SlotStatus.AVAILABLE);
            log.info("Booking {} cancelled due to payment failure, slot {} released",
                    bookingId, booking.getSlot().getId());
        }
    }

    private void validateOperatingHours(Station station, BookingRequest request) {
        if (station.getOpeningTime() == null || station.getClosingTime() == null) {
            return; // 24/7 station
        }

        LocalTime bookingStart = request.getStartTime().toLocalTime();
        LocalTime bookingEnd = request.getEndTime().toLocalTime();
        LocalTime opening = station.getOpeningTime();
        LocalTime closing = station.getClosingTime();

        boolean withinHours;
        if (closing.isAfter(opening)) {
            // Normal hours (e.g., 06:00 - 22:00)
            withinHours = !bookingStart.isBefore(opening) && !bookingEnd.isAfter(closing);
        } else {
            // Overnight hours (e.g., 22:00 - 06:00)
            withinHours = !bookingStart.isBefore(opening) || !bookingEnd.isAfter(closing);
        }

        if (!withinHours) {
            throw new BadRequestException(
                    String.format("Booking must be within station operating hours: %s - %s", opening, closing));
        }
    }

    private BookingResponse mapToResponse(Booking booking) {
        return BookingResponse.builder()
                .id(booking.getId())
                .userId(booking.getUser().getId())
                .userName(booking.getUser().getName())
                .stationId(booking.getStation().getId())
                .stationName(booking.getStation().getName())
                .slotId(booking.getSlot().getId())
                .slotNumber(booking.getSlot().getSlotNumber())
                .startTime(booking.getStartTime())
                .endTime(booking.getEndTime())
                .totalAmount(booking.getTotalAmount())
                .status(booking.getStatus())
                .createdAt(booking.getCreatedAt())
                .build();
    }
}
