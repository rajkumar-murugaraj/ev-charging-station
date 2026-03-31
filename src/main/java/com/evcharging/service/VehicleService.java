package com.evcharging.service;

import com.evcharging.dto.request.VehicleRequest;
import com.evcharging.dto.response.VehicleResponse;
import com.evcharging.entity.User;
import com.evcharging.entity.Vehicle;
import com.evcharging.exception.ResourceNotFoundException;
import com.evcharging.exception.UnauthorizedException;
import com.evcharging.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class VehicleService {
    private final VehicleRepository vehicleRepository;

    @Transactional
    public VehicleResponse createVehicle(VehicleRequest request, User user) {
        if (Boolean.TRUE.equals(request.getIsDefault())) {
            vehicleRepository.findByUserIdAndIsDefaultTrue(user.getId())
                    .ifPresent(v -> { v.setIsDefault(false); vehicleRepository.save(v); });
        }
        Vehicle vehicle = Vehicle.builder()
                .user(user).model(request.getModel())
                .batteryCapacityKwh(request.getBatteryCapacityKwh())
                .connectorType(request.getConnectorType())
                .consumptionPerKm(request.getConsumptionPerKm())
                .licensePlate(request.getLicensePlate())
                .isDefault(Boolean.TRUE.equals(request.getIsDefault()))
                .build();
        return mapToResponse(vehicleRepository.save(vehicle));
    }

    public List<VehicleResponse> getUserVehicles(User user) {
        return vehicleRepository.findByUserId(user.getId()).stream().map(this::mapToResponse).toList();
    }

    @Transactional
    public VehicleResponse updateVehicle(Long id, VehicleRequest request, User user) {
        Vehicle v = vehicleRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle", "id", id));
        v.setModel(request.getModel());
        v.setBatteryCapacityKwh(request.getBatteryCapacityKwh());
        v.setConnectorType(request.getConnectorType());
        v.setConsumptionPerKm(request.getConsumptionPerKm());
        v.setLicensePlate(request.getLicensePlate());
        if (Boolean.TRUE.equals(request.getIsDefault())) {
            vehicleRepository.findByUserIdAndIsDefaultTrue(user.getId())
                    .ifPresent(old -> { old.setIsDefault(false); vehicleRepository.save(old); });
            v.setIsDefault(true);
        }
        return mapToResponse(vehicleRepository.save(v));
    }

    @Transactional
    public void deleteVehicle(Long id, User user) {
        Vehicle v = vehicleRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle", "id", id));
        vehicleRepository.delete(v);
    }

    private VehicleResponse mapToResponse(Vehicle v) {
        return VehicleResponse.builder()
                .id(v.getId()).model(v.getModel())
                .batteryCapacityKwh(v.getBatteryCapacityKwh())
                .connectorType(v.getConnectorType())
                .consumptionPerKm(v.getConsumptionPerKm())
                .licensePlate(v.getLicensePlate())
                .isDefault(v.getIsDefault())
                .createdAt(v.getCreatedAt())
                .build();
    }
}
