package com.evcharging.controller;

import com.evcharging.dto.response.FavoriteResponse;
import com.evcharging.entity.User;
import com.evcharging.service.FavoriteService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/favorites")
@RequiredArgsConstructor
public class FavoriteController {
    private final FavoriteService favoriteService;

    @PostMapping("/{stationId}")
    public ResponseEntity<?> toggleFavorite(@PathVariable Long stationId, @AuthenticationPrincipal User user) {
        FavoriteResponse result = favoriteService.toggleFavorite(stationId, user);
        return ResponseEntity.ok(Map.of("favorited", result != null, "favorite", result != null ? result : Map.of()));
    }

    @PutMapping("/{stationId}/notify")
    public ResponseEntity<FavoriteResponse> setNotify(@PathVariable Long stationId, @RequestParam boolean enabled, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(favoriteService.setNotify(stationId, user, enabled));
    }

    @GetMapping
    public ResponseEntity<Page<FavoriteResponse>> getMyFavorites(@PageableDefault(size = 20) Pageable pageable, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(favoriteService.getUserFavorites(user.getId(), pageable));
    }

    @GetMapping("/{stationId}/check")
    public ResponseEntity<Map<String, Boolean>> checkFavorite(@PathVariable Long stationId, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(Map.of("favorited", favoriteService.isFavorited(user.getId(), stationId)));
    }
}
