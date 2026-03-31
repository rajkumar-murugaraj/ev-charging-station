package com.evcharging.service;

import com.evcharging.dto.request.ChangePasswordRequest;
import com.evcharging.dto.request.UpdateProfileRequest;
import com.evcharging.dto.request.UserPreferencesRequest;
import com.evcharging.dto.response.UserResponse;
import com.evcharging.entity.User;
import com.evcharging.exception.BadRequestException;
import com.evcharging.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserResponse getProfile(User user) {
        return mapToResponse(user);
    }

    @Transactional
    public UserResponse updateProfile(User user, UpdateProfileRequest request) {
        user.setName(request.getName());
        if (request.getPhone() != null) {
            if (userRepository.existsByPhone(request.getPhone())
                    && !request.getPhone().equals(user.getPhone())) {
                throw new BadRequestException("Phone number already in use");
            }
            user.setPhone(request.getPhone());
        }
        userRepository.save(user);
        return mapToResponse(user);
    }

    @Transactional
    public void changePassword(User user, ChangePasswordRequest request) {
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    @Transactional
    public UserResponse updatePreferences(User user, UserPreferencesRequest request) {
        if (request.getLocale() != null) user.setLocale(request.getLocale());
        if (request.getDarkMode() != null) user.setDarkMode(request.getDarkMode());
        userRepository.save(user);
        return mapToResponse(user);
    }

    private UserResponse mapToResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(user.getRole())
                .avatarUrl(user.getAvatarUrl())
                .locale(user.getLocale())
                .darkMode(user.getDarkMode())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
