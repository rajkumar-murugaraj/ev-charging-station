package com.evcharging.service;

import com.evcharging.dto.request.AdminUserUpdateRequest;
import com.evcharging.dto.response.AdminStatsResponse;
import com.evcharging.dto.response.AdminUserResponse;
import com.evcharging.entity.BookingStatus;
import com.evcharging.entity.SlotStatus;
import com.evcharging.entity.User;
import com.evcharging.exception.ResourceNotFoundException;
import com.evcharging.repository.BookingRepository;
import com.evcharging.repository.ChargingSlotRepository;
import com.evcharging.repository.StationRepository;
import com.evcharging.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class AdminService {
    private final UserRepository userRepository;
    private final StationRepository stationRepository;
    private final BookingRepository bookingRepository;
    private final ChargingSlotRepository slotRepository;

    public Page<AdminUserResponse> getAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable).map(this::mapToResponse);
    }

    public Page<AdminUserResponse> searchUsers(String keyword, Pageable pageable) {
        return userRepository.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(keyword, keyword, pageable)
                .map(this::mapToResponse);
    }

    @Transactional
    public AdminUserResponse updateUser(Long id, AdminUserUpdateRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
        if (request.getRole() != null) user.setRole(request.getRole());
        if (request.getBanned() != null) {
            user.setBanned(request.getBanned());
            user.setBanReason(request.getBanReason());
        }
        return mapToResponse(userRepository.save(user));
    }

    public AdminStatsResponse getPlatformStats() {
        long totalUsers = userRepository.count();
        long totalStations = stationRepository.count();
        long totalBookings = bookingRepository.count();
        long totalSlots = slotRepository.count();
        long availableSlots = slotRepository.countByStatus(SlotStatus.AVAILABLE);
        long activeBookings = bookingRepository.countByStatus(BookingStatus.CONFIRMED);
        BigDecimal totalRevenue = bookingRepository.sumTotalAmountByStatus(BookingStatus.COMPLETED);

        return AdminStatsResponse.builder()
                .totalUsers(totalUsers).totalStations(totalStations).totalBookings(totalBookings)
                .totalRevenue(totalRevenue).totalSlots(totalSlots).availableSlots(availableSlots)
                .activeBookings(activeBookings).build();
    }

    private AdminUserResponse mapToResponse(User u) {
        return AdminUserResponse.builder()
                .id(u.getId()).name(u.getName()).email(u.getEmail()).phone(u.getPhone()).role(u.getRole())
                .avatarUrl(u.getAvatarUrl()).banned(u.getBanned()).banReason(u.getBanReason())
                .locale(u.getLocale()).darkMode(u.getDarkMode()).createdAt(u.getCreatedAt()).build();
    }
}
