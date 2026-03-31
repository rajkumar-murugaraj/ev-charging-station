package com.evcharging.service;

import com.evcharging.dto.request.MaintenanceTicketRequest;
import com.evcharging.dto.response.MaintenanceTicketResponse;
import com.evcharging.entity.*;
import com.evcharging.exception.ResourceNotFoundException;
import com.evcharging.exception.UnauthorizedException;
import com.evcharging.repository.ChargingSlotRepository;
import com.evcharging.repository.MaintenanceTicketRepository;
import com.evcharging.repository.StationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class MaintenanceTicketService {
    private final MaintenanceTicketRepository ticketRepository;
    private final StationRepository stationRepository;
    private final ChargingSlotRepository slotRepository;

    @Transactional
    public MaintenanceTicketResponse createTicket(MaintenanceTicketRequest request, User user) {
        Station station = stationRepository.findById(request.getStationId())
                .orElseThrow(() -> new ResourceNotFoundException("Station", "id", request.getStationId()));
        if (!station.getOwner().getId().equals(user.getId())) throw new UnauthorizedException("Not your station");

        MaintenanceTicket ticket = MaintenanceTicket.builder()
                .station(station).reportedBy(user).title(request.getTitle()).description(request.getDescription())
                .priority(request.getPriority() != null ? request.getPriority() : TicketPriority.MEDIUM).build();

        if (request.getSlotId() != null) {
            ChargingSlot slot = slotRepository.findById(request.getSlotId())
                    .orElseThrow(() -> new ResourceNotFoundException("Slot", "id", request.getSlotId()));
            ticket.setSlot(slot);
            slot.setStatus(SlotStatus.MAINTENANCE);
            slotRepository.save(slot);
        }
        return mapToResponse(ticketRepository.save(ticket));
    }

    public Page<MaintenanceTicketResponse> getStationTickets(Long stationId, Pageable pageable) {
        return ticketRepository.findByStationId(stationId, pageable).map(this::mapToResponse);
    }

    @Transactional
    public MaintenanceTicketResponse updateStatus(Long id, TicketStatus status, User user) {
        MaintenanceTicket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("MaintenanceTicket", "id", id));
        ticket.setStatus(status);
        if (status == TicketStatus.RESOLVED || status == TicketStatus.CLOSED) {
            ticket.setResolvedAt(LocalDateTime.now());
            if (ticket.getSlot() != null) {
                ticket.getSlot().setStatus(SlotStatus.AVAILABLE);
                slotRepository.save(ticket.getSlot());
            }
        }
        return mapToResponse(ticketRepository.save(ticket));
    }

    private MaintenanceTicketResponse mapToResponse(MaintenanceTicket t) {
        return MaintenanceTicketResponse.builder()
                .id(t.getId()).stationId(t.getStation().getId()).stationName(t.getStation().getName())
                .slotId(t.getSlot() != null ? t.getSlot().getId() : null)
                .slotNumber(t.getSlot() != null ? t.getSlot().getSlotNumber() : null)
                .title(t.getTitle()).description(t.getDescription()).status(t.getStatus()).priority(t.getPriority())
                .reportedByName(t.getReportedBy().getName()).resolvedAt(t.getResolvedAt()).createdAt(t.getCreatedAt())
                .build();
    }
}
