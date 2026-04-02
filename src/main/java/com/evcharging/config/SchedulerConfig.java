package com.evcharging.config;

import com.evcharging.entity.Booking;
import com.evcharging.entity.BookingStatus;
import com.evcharging.entity.SlotStatus;
import com.evcharging.repository.BookingRepository;
import com.evcharging.service.NotificationService;
import com.evcharging.service.SlotService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Component
@EnableScheduling
@org.springframework.scheduling.annotation.EnableAsync
@RequiredArgsConstructor
@Slf4j
public class SchedulerConfig {

    private final BookingRepository bookingRepository;
    private final SlotService slotService;
    private final NotificationService notificationService;

    @Value("${notification.booking-reminder-minutes:30}")
    private int reminderMinutes;

    /**
     * Auto-complete confirmed bookings whose end time has passed.
     * Runs every 5 minutes.
     */
    @Scheduled(fixedRate = 300000)
    @Transactional
    public void autoCompleteExpiredBookings() {
        List<Booking> expiredBookings = bookingRepository.findByStatusAndEndTimeBefore(
                BookingStatus.CONFIRMED, LocalDateTime.now());

        for (Booking booking : expiredBookings) {
            booking.setStatus(BookingStatus.COMPLETED);
            bookingRepository.save(booking);
            slotService.updateSlotStatus(booking.getSlot().getId(), SlotStatus.AVAILABLE);
            log.info("Auto-completed booking: {}", booking.getId());
        }

        if (!expiredBookings.isEmpty()) {
            log.info("Auto-completed {} expired bookings", expiredBookings.size());
        }
    }

    /**
     * Cancel pending bookings that haven't been paid within 30 minutes.
     * Runs every 10 minutes.
     */
    @Scheduled(fixedRate = 600000)
    @Transactional
    public void cancelAbandonedBookings() {
        LocalDateTime threshold = LocalDateTime.now().minusMinutes(30);
        List<Booking> abandonedBookings = bookingRepository.findByStatusAndStartTimeBefore(
                BookingStatus.PENDING, threshold);

        for (Booking booking : abandonedBookings) {
            booking.setStatus(BookingStatus.CANCELLED);
            bookingRepository.save(booking);
            slotService.updateSlotStatus(booking.getSlot().getId(), SlotStatus.AVAILABLE);
            log.info("Auto-cancelled abandoned booking: {}", booking.getId());
        }

        if (!abandonedBookings.isEmpty()) {
            log.info("Auto-cancelled {} abandoned bookings", abandonedBookings.size());
        }
    }

    /**
     * Send booking reminders 30 minutes before start time.
     * Runs every 5 minutes.
     */
    @Scheduled(fixedRate = 300000)
    public void sendBookingReminders() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime reminderWindow = now.plusMinutes(reminderMinutes);

        List<Booking> upcomingBookings = bookingRepository.findUpcomingBookings(
                BookingStatus.CONFIRMED, now, reminderWindow);

        for (Booking booking : upcomingBookings) {
            try {
                notificationService.notifyBookingReminder(
                        booking.getUser(),
                        booking.getStation().getName(),
                        booking.getStartTime().toString(),
                        booking.getId());
            } catch (Exception e) {
                log.warn("Failed to send reminder for booking {}: {}", booking.getId(), e.getMessage());
            }
        }

        if (!upcomingBookings.isEmpty()) {
            log.info("Sent {} booking reminders", upcomingBookings.size());
        }
    }
}
