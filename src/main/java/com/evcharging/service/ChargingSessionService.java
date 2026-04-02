package com.evcharging.service;

import com.evcharging.dto.request.StartSessionRequest;
import com.evcharging.dto.response.ChargingSessionResponse;
import com.evcharging.entity.*;
import com.evcharging.exception.BadRequestException;
import com.evcharging.exception.ResourceNotFoundException;
import com.evcharging.repository.BookingRepository;
import com.evcharging.repository.ChargingSessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChargingSessionService {
    private final ChargingSessionRepository sessionRepository;
    private final BookingRepository bookingRepository;

    @Transactional
    public ChargingSessionResponse startSession(StartSessionRequest request, User user) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", request.getBookingId()));
        if (!booking.getUser().getId().equals(user.getId())) throw new BadRequestException("Not your booking");
        if (booking.getStatus() != BookingStatus.CONFIRMED) throw new BadRequestException("Booking must be confirmed");
        if (sessionRepository.findByBookingId(booking.getId()).isPresent()) throw new BadRequestException("Session already exists");

        ChargingSession session = ChargingSession.builder()
                .booking(booking).user(user).slot(booking.getSlot()).station(booking.getStation())
                .startBatteryPercent(request.getStartBatteryPercent() != null ? request.getStartBatteryPercent() : 20.0)
                .currentBatteryPercent(request.getStartBatteryPercent() != null ? request.getStartBatteryPercent() : 20.0)
                .targetBatteryPercent(request.getTargetBatteryPercent() != null ? request.getTargetBatteryPercent() : 80.0)
                .startedAt(LocalDateTime.now()).build();
        return mapToResponse(sessionRepository.save(session));
    }

    @Transactional
    public ChargingSessionResponse stopSession(Long id, User user) {
        ChargingSession session = sessionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ChargingSession", "id", id));
        if (!session.getUser().getId().equals(user.getId())) throw new BadRequestException("Not your session");
        if (session.getStatus() != SessionStatus.CHARGING) throw new BadRequestException("Session not active");

        session.setStatus(SessionStatus.STOPPED);
        session.setEndedAt(LocalDateTime.now());

        // If progress service hasn't updated yet, calculate final values
        if (session.getEnergyDeliveredKwh() == null || session.getEnergyDeliveredKwh() == 0.0) {
            long minutes = Duration.between(session.getStartedAt(), session.getEndedAt()).toMinutes();
            double hours = minutes / 60.0;
            BigDecimal pricePerHour = session.getSlot().getPricePerHour();
            session.setCostAccumulated(pricePerHour.multiply(BigDecimal.valueOf(hours)));
            double batteryGain = Math.min(hours * 20, session.getTargetBatteryPercent() - session.getStartBatteryPercent());
            session.setCurrentBatteryPercent(session.getStartBatteryPercent() + Math.max(0, batteryGain));
            session.setEnergyDeliveredKwh(hours * 7.0);
        }

        return mapToResponse(sessionRepository.save(session));
    }

    public List<ChargingSessionResponse> getActiveSessions(User user) {
        return sessionRepository.findByUserIdAndStatus(user.getId(), SessionStatus.CHARGING)
                .stream().map(this::mapToResponse).toList();
    }

    public ChargingSessionResponse getByBooking(Long bookingId) {
        return sessionRepository.findByBookingId(bookingId).map(this::mapToResponse).orElse(null);
    }

    private ChargingSessionResponse mapToResponse(ChargingSession s) {
        return ChargingSessionResponse.builder()
                .id(s.getId()).bookingId(s.getBooking().getId())
                .slotNumber(s.getSlot().getSlotNumber()).stationName(s.getStation().getName())
                .startBatteryPercent(s.getStartBatteryPercent()).currentBatteryPercent(s.getCurrentBatteryPercent())
                .targetBatteryPercent(s.getTargetBatteryPercent()).status(s.getStatus())
                .energyDeliveredKwh(s.getEnergyDeliveredKwh()).costAccumulated(s.getCostAccumulated())
                .startedAt(s.getStartedAt()).endedAt(s.getEndedAt()).build();
    }
}
