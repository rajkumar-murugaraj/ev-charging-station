package com.evcharging.event;

import com.evcharging.entity.BookingStatus;
import lombok.Getter;
import org.springframework.context.ApplicationEvent;

@Getter
public class BookingEvent extends ApplicationEvent {

    private final Long bookingId;
    private final Long userId;
    private final Long stationId;
    private final BookingStatus status;

    public BookingEvent(Object source, Long bookingId, Long userId, Long stationId, BookingStatus status) {
        super(source);
        this.bookingId = bookingId;
        this.userId = userId;
        this.stationId = stationId;
        this.status = status;
    }
}
