package com.evcharging.repository;

import com.evcharging.entity.MaintenanceTicket;
import com.evcharging.entity.TicketStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MaintenanceTicketRepository extends JpaRepository<MaintenanceTicket, Long> {
    @EntityGraph(attributePaths = {"station", "slot", "reportedBy"})
    Page<MaintenanceTicket> findByStationId(Long stationId, Pageable pageable);

    Page<MaintenanceTicket> findByStatus(TicketStatus status, Pageable pageable);

    Page<MaintenanceTicket> findByStationIdAndStatus(Long stationId, TicketStatus status, Pageable pageable);
}
