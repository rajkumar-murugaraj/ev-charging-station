package com.evcharging.service;

import com.evcharging.dto.request.WaitlistRequest;
import com.evcharging.dto.response.WaitlistResponse;
import com.evcharging.entity.*;
import com.evcharging.exception.BadRequestException;
import com.evcharging.exception.ResourceNotFoundException;
import com.evcharging.repository.StationRepository;
import com.evcharging.repository.WaitlistEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
public class WaitlistService {
    private final WaitlistEntryRepository waitlistRepository;
    private final StationRepository stationRepository;
    private final NotificationService notificationService;

    @Transactional
    public WaitlistResponse joinWaitlist(WaitlistRequest request, User user) {
        if (waitlistRepository.existsByUserIdAndStationIdAndStatus(user.getId(), request.getStationId(), WaitlistStatus.WAITING)) {
            throw new BadRequestException("You are already on the waitlist for this station");
        }
        Station station = stationRepository.findById(request.getStationId())
                .orElseThrow(() -> new ResourceNotFoundException("Station", "id", request.getStationId()));
        WaitlistEntry entry = WaitlistEntry.builder()
                .user(user).station(station).chargerType(request.getChargerType()).build();
        entry = waitlistRepository.save(entry);
        int position = (int) waitlistRepository.countByStationIdAndStatus(station.getId(), WaitlistStatus.WAITING);
        return mapToResponse(entry, position);
    }

    @Transactional
    public void leaveWaitlist(Long id, User user) {
        WaitlistEntry entry = waitlistRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("WaitlistEntry", "id", id));
        if (!entry.getUser().getId().equals(user.getId())) throw new BadRequestException("Not your waitlist entry");
        entry.setStatus(WaitlistStatus.CANCELLED);
        waitlistRepository.save(entry);
    }

    public List<WaitlistResponse> getUserWaitlist(User user) {
        List<WaitlistEntry> entries = waitlistRepository.findByUserIdAndStatus(user.getId(), WaitlistStatus.WAITING);
        AtomicInteger pos = new AtomicInteger(1);
        return entries.stream().map(e -> mapToResponse(e, pos.getAndIncrement())).toList();
    }

    @Transactional
    public void notifyWaitlistForStation(Long stationId, ChargerType chargerType) {
        List<WaitlistEntry> entries = chargerType != null
                ? waitlistRepository.findByStationIdAndChargerTypeAndStatusOrderByCreatedAtAsc(stationId, chargerType, WaitlistStatus.WAITING)
                : waitlistRepository.findByStationIdAndStatusOrderByCreatedAtAsc(stationId, WaitlistStatus.WAITING);
        if (!entries.isEmpty()) {
            WaitlistEntry first = entries.get(0);
            first.setStatus(WaitlistStatus.NOTIFIED);
            first.setNotifiedAt(LocalDateTime.now());
            waitlistRepository.save(first);
            notificationService.sendNotification(first.getUser(), "Slot Available!",
                    "A slot is now available at " + first.getStation().getName(), NotificationType.SLOT_AVAILABLE, stationId);
        }
    }

    private WaitlistResponse mapToResponse(WaitlistEntry e, int position) {
        return WaitlistResponse.builder()
                .id(e.getId()).stationId(e.getStation().getId()).stationName(e.getStation().getName())
                .chargerType(e.getChargerType()).status(e.getStatus()).position(position).createdAt(e.getCreatedAt()).build();
    }
}
