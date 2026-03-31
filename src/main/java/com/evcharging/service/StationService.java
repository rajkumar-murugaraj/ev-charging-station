package com.evcharging.service;

import com.evcharging.dto.request.StationRequest;
import com.evcharging.dto.response.SlotResponse;
import com.evcharging.dto.response.StationResponse;
import com.evcharging.entity.SlotStatus;
import com.evcharging.entity.Station;
import com.evcharging.entity.User;
import com.evcharging.exception.ResourceNotFoundException;
import com.evcharging.exception.UnauthorizedException;
import com.evcharging.repository.StationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StationService {

    private final StationRepository stationRepository;

    @Transactional
    @CacheEvict(value = "stations", allEntries = true)
    public StationResponse createStation(StationRequest request, User owner) {
        Station station = Station.builder()
                .name(request.getName())
                .address(request.getAddress())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .amenities(request.getAmenities())
                .openingTime(request.getOpeningTime())
                .closingTime(request.getClosingTime())
                .owner(owner)
                .build();

        station = stationRepository.save(station);
        return mapToResponse(station);
    }

    public Page<StationResponse> getAllStations(Pageable pageable) {
        return stationRepository.findAll(pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "stations", key = "#id")
    public StationResponse getStationById(Long id) {
        Station station = stationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Station", "id", id));
        return mapToResponse(station);
    }

    @Transactional
    @CacheEvict(value = "stations", allEntries = true)
    public StationResponse updateStation(Long id, StationRequest request, User owner) {
        Station station = stationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Station", "id", id));

        if (!station.getOwner().getId().equals(owner.getId())) {
            throw new UnauthorizedException("You can only update your own stations");
        }

        station.setName(request.getName());
        station.setAddress(request.getAddress());
        station.setLatitude(request.getLatitude());
        station.setLongitude(request.getLongitude());
        station.setAmenities(request.getAmenities());
        station.setOpeningTime(request.getOpeningTime());
        station.setClosingTime(request.getClosingTime());

        station = stationRepository.save(station);
        return mapToResponse(station);
    }

    @Transactional
    @CacheEvict(value = "stations", allEntries = true)
    public void deleteStation(Long id, User user) {
        Station station = stationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Station", "id", id));

        if (!station.getOwner().getId().equals(user.getId())
                && !user.getRole().name().equals("ADMIN")) {
            throw new UnauthorizedException("You can only delete your own stations");
        }

        stationRepository.delete(station);
    }

    @Transactional(readOnly = true)
    public List<Station> findNearbyStationEntities(Double lat, Double lng, Double radius) {
        List<Long> ids = stationRepository.findNearbyStationIds(lat, lng, radius);
        if (ids.isEmpty()) {
            return List.of();
        }
        List<Station> stations = stationRepository.findAllByIdWithGraph(ids);
        java.util.Map<Long, Station> stationMap = stations.stream()
                .collect(java.util.stream.Collectors.toMap(Station::getId, s -> s));
        return ids.stream()
                .map(stationMap::get)
                .filter(java.util.Objects::nonNull)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<StationResponse> findNearbyStations(Double lat, Double lng, Double radius) {
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            throw new com.evcharging.exception.BadRequestException("Invalid coordinates");
        }
        return findNearbyStationEntities(lat, lng, radius)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public Page<StationResponse> searchStations(String keyword, Pageable pageable) {
        return stationRepository.searchByKeyword(keyword, pageable).map(this::mapToResponse);
    }

    public Station getStationEntity(Long id) {
        return stationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Station", "id", id));
    }

    private StationResponse mapToResponse(Station station) {
        List<SlotResponse> slotResponses = station.getSlots() != null
                ? station.getSlots().stream().map(slot -> SlotResponse.builder()
                        .id(slot.getId())
                        .slotNumber(slot.getSlotNumber())
                        .chargerType(slot.getChargerType())
                        .pricePerHour(slot.getPricePerHour())
                        .status(slot.getStatus())
                        .stationId(station.getId())
                        .build())
                .toList()
                : List.of();

        long availableSlots = station.getSlots() != null
                ? station.getSlots().stream().filter(s -> s.getStatus() == SlotStatus.AVAILABLE).count()
                : 0;

        return StationResponse.builder()
                .id(station.getId())
                .name(station.getName())
                .address(station.getAddress())
                .latitude(station.getLatitude())
                .longitude(station.getLongitude())
                .amenities(station.getAmenities())
                .openingTime(station.getOpeningTime())
                .closingTime(station.getClosingTime())
                .averageRating(station.getAverageRating())
                .totalReviews(station.getTotalReviews())
                .ownerId(station.getOwner().getId())
                .ownerName(station.getOwner().getName())
                .totalSlots(station.getSlots() != null ? station.getSlots().size() : 0)
                .availableSlots((int) availableSlots)
                .slots(slotResponses)
                .createdAt(station.getCreatedAt())
                .build();
    }
}
