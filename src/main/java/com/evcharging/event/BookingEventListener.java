package com.evcharging.event;

import com.evcharging.entity.BookingStatus;
import com.evcharging.service.WaitlistService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class BookingEventListener {

    private final WaitlistService waitlistService;

    @Async
    @EventListener
    public void handleBookingEvent(BookingEvent event) {
        log.info("Booking event: bookingId={}, status={}, userId={}, stationId={}",
                event.getBookingId(), event.getStatus(), event.getUserId(), event.getStationId());

        if (event.getStatus() == BookingStatus.CANCELLED || event.getStatus() == BookingStatus.COMPLETED) {
            try {
                waitlistService.notifyWaitlistForStation(event.getStationId(), null);
            } catch (Exception e) {
                log.warn("Failed to notify waitlist for station {}: {}", event.getStationId(), e.getMessage());
            }
        }
    }
}
