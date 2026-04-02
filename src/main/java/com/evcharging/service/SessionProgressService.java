package com.evcharging.service;

import com.evcharging.dto.response.SessionProgressUpdate;
import com.evcharging.entity.ChargingSession;
import com.evcharging.entity.SessionStatus;
import com.evcharging.repository.ChargingSessionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class SessionProgressService {

    private final ChargingSessionRepository sessionRepository;
    private final SimpMessagingTemplate messagingTemplate;

    private static final double CHARGE_RATE_PERCENT_PER_HOUR = 20.0;
    private static final double ENERGY_RATE_KWH_PER_HOUR = 7.0;

    @Scheduled(fixedRate = 5000)
    @Transactional
    public void updateActiveSessions() {
        List<ChargingSession> activeSessions = sessionRepository.findByStatus(SessionStatus.CHARGING);

        for (ChargingSession session : activeSessions) {
            try {
                updateAndBroadcast(session);
            } catch (Exception e) {
                log.warn("Failed to update session {}: {}", session.getId(), e.getMessage());
            }
        }
    }

    private void updateAndBroadcast(ChargingSession session) {
        LocalDateTime now = LocalDateTime.now();
        long elapsedMinutes = Duration.between(session.getStartedAt(), now).toMinutes();
        double elapsedHours = elapsedMinutes / 60.0;

        double maxBatteryGain = session.getTargetBatteryPercent() - session.getStartBatteryPercent();
        double batteryGain = Math.min(elapsedHours * CHARGE_RATE_PERCENT_PER_HOUR, maxBatteryGain);
        double currentBattery = session.getStartBatteryPercent() + Math.max(0, batteryGain);

        double energyDelivered = elapsedHours * ENERGY_RATE_KWH_PER_HOUR;
        BigDecimal cost = session.getSlot().getPricePerHour().multiply(BigDecimal.valueOf(elapsedHours));

        double remainingPercent = session.getTargetBatteryPercent() - currentBattery;
        double etaMinutes = remainingPercent > 0.1
                ? (remainingPercent / CHARGE_RATE_PERCENT_PER_HOUR) * 60.0
                : 0;

        session.setCurrentBatteryPercent(Math.min(currentBattery, session.getTargetBatteryPercent()));
        session.setEnergyDeliveredKwh(energyDelivered);
        session.setCostAccumulated(cost);

        if (currentBattery >= session.getTargetBatteryPercent()) {
            session.setCurrentBatteryPercent(session.getTargetBatteryPercent());
            session.setStatus(SessionStatus.COMPLETED);
            session.setEndedAt(now);
        }

        sessionRepository.save(session);

        SessionProgressUpdate update = SessionProgressUpdate.builder()
                .id(session.getId())
                .currentBatteryPercent(session.getCurrentBatteryPercent())
                .targetBatteryPercent(session.getTargetBatteryPercent())
                .energyDeliveredKwh(session.getEnergyDeliveredKwh())
                .costAccumulated(session.getCostAccumulated())
                .estimatedMinutesRemaining(etaMinutes)
                .status(session.getStatus())
                .build();

        messagingTemplate.convertAndSend(
                "/topic/session/" + session.getId() + "/progress", update);
    }
}
