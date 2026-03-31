package com.evcharging.event;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class BookingEventListener {

    @Async
    @EventListener
    public void handleBookingEvent(BookingEvent event) {
        log.info("Booking event: bookingId={}, status={}, userId={}, stationId={}",
                event.getBookingId(), event.getStatus(), event.getUserId(), event.getStationId());

        // Future: Send email/push notification, update analytics, etc.
    }
}
