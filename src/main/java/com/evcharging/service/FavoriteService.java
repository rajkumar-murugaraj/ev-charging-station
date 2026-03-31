package com.evcharging.service;

import com.evcharging.dto.response.FavoriteResponse;
import com.evcharging.entity.*;
import com.evcharging.exception.ResourceNotFoundException;
import com.evcharging.repository.FavoriteRepository;
import com.evcharging.repository.StationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class FavoriteService {
    private final FavoriteRepository favoriteRepository;
    private final StationRepository stationRepository;

    @Transactional
    public FavoriteResponse toggleFavorite(Long stationId, User user) {
        var existing = favoriteRepository.findByUserIdAndStationId(user.getId(), stationId);
        if (existing.isPresent()) {
            favoriteRepository.delete(existing.get());
            return null;
        }
        Station station = stationRepository.findById(stationId)
                .orElseThrow(() -> new ResourceNotFoundException("Station", "id", stationId));
        Favorite fav = Favorite.builder().user(user).station(station).build();
        fav = favoriteRepository.save(fav);
        return mapToResponse(fav);
    }

    @Transactional
    public FavoriteResponse setNotify(Long stationId, User user, boolean enabled) {
        Favorite fav = favoriteRepository.findByUserIdAndStationId(user.getId(), stationId)
                .orElseThrow(() -> new ResourceNotFoundException("Favorite", "stationId", stationId));
        fav.setNotifyOnAvailable(enabled);
        fav = favoriteRepository.save(fav);
        return mapToResponse(fav);
    }

    public Page<FavoriteResponse> getUserFavorites(Long userId, Pageable pageable) {
        return favoriteRepository.findByUserId(userId, pageable).map(this::mapToResponse);
    }

    public boolean isFavorited(Long userId, Long stationId) {
        return favoriteRepository.existsByUserIdAndStationId(userId, stationId);
    }

    private FavoriteResponse mapToResponse(Favorite f) {
        Station s = f.getStation();
        long available = s.getSlots() != null ? s.getSlots().stream().filter(sl -> sl.getStatus() == SlotStatus.AVAILABLE).count() : 0;
        return FavoriteResponse.builder()
                .id(f.getId())
                .stationId(s.getId())
                .stationName(s.getName())
                .stationAddress(s.getAddress())
                .averageRating(s.getAverageRating())
                .availableSlots((int) available)
                .notifyOnAvailable(f.getNotifyOnAvailable())
                .createdAt(f.getCreatedAt())
                .build();
    }
}
