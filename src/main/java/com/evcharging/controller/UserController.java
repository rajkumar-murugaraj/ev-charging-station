package com.evcharging.controller;

import com.evcharging.dto.request.ChangePasswordRequest;
import com.evcharging.dto.request.UpdateProfileRequest;
import com.evcharging.dto.request.UserPreferencesRequest;
import com.evcharging.dto.response.UserResponse;
import com.evcharging.entity.User;
import com.evcharging.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Users", description = "User profile management")
public class UserController {

    private final UserService userService;

    @GetMapping("/profile")
    @Operation(summary = "Get current user profile")
    public ResponseEntity<UserResponse> getProfile(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(userService.getProfile(user));
    }

    @PutMapping("/profile")
    @Operation(summary = "Update user profile")
    public ResponseEntity<UserResponse> updateProfile(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(userService.updateProfile(user, request));
    }

    @PutMapping("/change-password")
    @Operation(summary = "Change password")
    public ResponseEntity<String> changePassword(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(user, request);
        return ResponseEntity.ok("Password changed successfully");
    }

    @PutMapping("/preferences")
    @Operation(summary = "Update user preferences (locale, dark mode)")
    public ResponseEntity<UserResponse> updatePreferences(
            @AuthenticationPrincipal User user,
            @RequestBody UserPreferencesRequest request) {
        return ResponseEntity.ok(userService.updatePreferences(user, request));
    }
}
