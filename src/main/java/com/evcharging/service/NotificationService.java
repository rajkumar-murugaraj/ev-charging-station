package com.evcharging.service;

import com.evcharging.dto.response.NotificationResponse;
import com.evcharging.entity.Notification;
import com.evcharging.entity.NotificationType;
import com.evcharging.entity.User;
import com.evcharging.exception.ResourceNotFoundException;
import com.evcharging.exception.UnauthorizedException;
import com.evcharging.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final JavaMailSender mailSender;

    @Value("${notification.email.enabled:false}")
    private boolean emailEnabled;

    @Value("${notification.email.from:noreply@evcharging.com}")
    private String fromEmail;

    @Transactional
    public void sendNotification(User user, String title, String message, NotificationType type, Long referenceId) {
        Notification notification = Notification.builder()
                .user(user)
                .title(title)
                .message(message)
                .type(type)
                .referenceId(referenceId)
                .build();

        notificationRepository.save(notification);
        log.info("Notification sent to user {}: {} - {}", user.getId(), type, title);

        // Send email if enabled
        if (emailEnabled) {
            sendEmailAsync(user.getEmail(), title, message);
        }
    }

    public Page<NotificationResponse> getNotifications(Long userId, Pageable pageable) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(this::mapToResponse);
    }

    public Page<NotificationResponse> getUnreadNotifications(Long userId, Pageable pageable) {
        return notificationRepository.findByUserIdAndReadFalseOrderByCreatedAtDesc(userId, pageable)
                .map(this::mapToResponse);
    }

    public Long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public NotificationResponse markAsRead(Long notificationId, User user) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification", "id", notificationId));

        if (!notification.getUser().getId().equals(user.getId())) {
            throw new UnauthorizedException("You can only manage your own notifications");
        }

        notification.setRead(true);
        notificationRepository.save(notification);
        return mapToResponse(notification);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsRead(userId);
    }

    // Convenience methods for common notification types
    public void notifyBookingConfirmed(User user, String stationName, Long bookingId) {
        sendNotification(user,
                "Booking Confirmed",
                String.format("Your booking at %s has been confirmed. Booking #%d", stationName, bookingId),
                NotificationType.BOOKING_CONFIRMED, bookingId);
    }

    public void notifyBookingCancelled(User user, String stationName, Long bookingId) {
        sendNotification(user,
                "Booking Cancelled",
                String.format("Your booking at %s has been cancelled. Booking #%d", stationName, bookingId),
                NotificationType.BOOKING_CANCELLED, bookingId);
    }

    public void notifyBookingReminder(User user, String stationName, String time, Long bookingId) {
        sendNotification(user,
                "Upcoming Booking Reminder",
                String.format("Your booking at %s starts at %s. Don't forget!", stationName, time),
                NotificationType.BOOKING_REMINDER, bookingId);
    }

    public void notifyPaymentSuccess(User user, String amount, Long bookingId) {
        sendNotification(user,
                "Payment Successful",
                String.format("Payment of $%s for Booking #%d was successful.", amount, bookingId),
                NotificationType.PAYMENT_SUCCESS, bookingId);
    }

    public void notifyPriceDrop(User user, String stationName, Long stationId) {
        sendNotification(user,
                "Price Drop Alert",
                String.format("Prices have dropped at %s! Book now for the best rates.", stationName),
                NotificationType.PRICE_DROP, stationId);
    }

    public void notifySlotAvailable(User user, String stationName, Long stationId) {
        sendNotification(user,
                "Slot Available",
                String.format("A charging slot is now available at %s.", stationName),
                NotificationType.SLOT_AVAILABLE, stationId);
    }

    public void notifyNewReview(User stationOwner, String stationName, int rating, Long stationId) {
        sendNotification(stationOwner,
                "New Review Received",
                String.format("Your station %s received a %d-star review.", stationName, rating),
                NotificationType.REVIEW_RECEIVED, stationId);
    }

    @Async
    protected void sendEmailAsync(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject("[EV Charging] " + subject);
            message.setText(body);
            mailSender.send(message);
            log.info("Email sent to {}: {}", to, subject);
        } catch (Exception e) {
            log.warn("Failed to send email to {}: {}", to, e.getMessage());
        }
    }

    private NotificationResponse mapToResponse(Notification notification) {
        return NotificationResponse.builder()
                .id(notification.getId())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .type(notification.getType())
                .read(notification.getRead())
                .referenceId(notification.getReferenceId())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}
