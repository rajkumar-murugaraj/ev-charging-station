package com.evcharging.service;

import com.evcharging.dto.request.SlotRequest;
import com.evcharging.dto.response.SlotResponse;
import com.evcharging.entity.ChargingSlot;
import com.evcharging.entity.SlotStatus;
import com.evcharging.entity.Station;
import com.evcharging.entity.User;
import com.evcharging.exception.BadRequestException;
import com.evcharging.exception.ResourceNotFoundException;
import com.evcharging.exception.UnauthorizedException;
import com.evcharging.repository.ChargingSlotRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class SlotService {

    private final ChargingSlotRepository slotRepository;
    private final StationService stationService;
    private final SlotAvailabilityService availabilityService;
    private final WaitlistService waitlistService;

    @Transactional
    @CacheEvict(value = "stations", allEntries = true)
    public SlotResponse createSlot(Long stationId, SlotRequest request, User owner) {
        Station station = stationService.getStationEntity(stationId);
        validateOwnership(station, owner);

        if (slotRepository.existsByStationIdAndSlotNumber(stationId, request.getSlotNumber())) {
            throw new BadRequestException("Slot number already exists in this station");
        }

        ChargingSlot slot = ChargingSlot.builder()
                .slotNumber(request.getSlotNumber())
                .chargerType(request.getChargerType())
                .pricePerHour(request.getPricePerHour())
                .status(request.getStatus() != null ? request.getStatus() : SlotStatus.AVAILABLE)
                .station(station)
                .build();

        slot = slotRepository.save(slot);
        availabilityService.broadcastSlotUpdate(stationId, mapToResponse(slot));
        return mapToResponse(slot);
    }

    public List<SlotResponse> getSlotsByStation(Long stationId) {
        return slotRepository.findByStationId(stationId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    @CacheEvict(value = "stations", allEntries = true)
    public SlotResponse updateSlot(Long stationId, Long slotId, SlotRequest request, User owner) {
        Station station = stationService.getStationEntity(stationId);
        validateOwnership(station, owner);

        ChargingSlot slot = slotRepository.findById(slotId)
                .orElseThrow(() -> new ResourceNotFoundException("Slot", "id", slotId));

        slot.setSlotNumber(request.getSlotNumber());
        slot.setChargerType(request.getChargerType());
        slot.setPricePerHour(request.getPricePerHour());
        if (request.getStatus() != null) {
            slot.setStatus(request.getStatus());
        }

        slot = slotRepository.save(slot);
        availabilityService.broadcastSlotUpdate(stationId, mapToResponse(slot));
        return mapToResponse(slot);
    }

    @Transactional
    @CacheEvict(value = "stations", allEntries = true)
    public void deleteSlot(Long stationId, Long slotId, User owner) {
        Station station = stationService.getStationEntity(stationId);
        validateOwnership(station, owner);

        ChargingSlot slot = slotRepository.findById(slotId)
                .orElseThrow(() -> new ResourceNotFoundException("Slot", "id", slotId));

        slotRepository.delete(slot);
    }

    @Transactional
    @CacheEvict(value = "stations", allEntries = true)
    public void updateSlotStatus(Long slotId, SlotStatus status) {
        ChargingSlot slot = slotRepository.findById(slotId)
                .orElseThrow(() -> new ResourceNotFoundException("Slot", "id", slotId));
        slot.setStatus(status);
        slotRepository.save(slot);
        availabilityService.broadcastSlotUpdate(slot.getStation().getId(), mapToResponse(slot));

        if (status == SlotStatus.AVAILABLE) {
            try {
                waitlistService.notifyWaitlistForStation(slot.getStation().getId(), slot.getChargerType());
            } catch (Exception e) {
                log.warn("Failed to notify waitlist for station {}: {}", slot.getStation().getId(), e.getMessage());
            }
        }
    }

    public ChargingSlot getSlotEntity(Long slotId) {
        return slotRepository.findById(slotId)
                .orElseThrow(() -> new ResourceNotFoundException("Slot", "id", slotId));
    }

    private void validateOwnership(Station station, User owner) {
        if (!station.getOwner().getId().equals(owner.getId())) {
            throw new UnauthorizedException("You can only manage slots for your own stations");
        }
    }

    private SlotResponse mapToResponse(ChargingSlot slot) {
        return SlotResponse.builder()
                .id(slot.getId())
                .slotNumber(slot.getSlotNumber())
                .chargerType(slot.getChargerType())
                .pricePerHour(slot.getPricePerHour())
                .status(slot.getStatus())
                .stationId(slot.getStation().getId())
                .build();
    }
}
