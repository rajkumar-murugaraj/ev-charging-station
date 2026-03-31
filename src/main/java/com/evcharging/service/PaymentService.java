package com.evcharging.service;

import com.evcharging.dto.request.PaymentRequest;
import com.evcharging.dto.request.PaymentVerifyRequest;
import com.evcharging.dto.response.PaymentResponse;
import com.evcharging.entity.*;
import com.evcharging.exception.BadRequestException;
import com.evcharging.exception.ResourceNotFoundException;
import com.evcharging.exception.UnauthorizedException;
import com.evcharging.repository.PaymentRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingService bookingService;

    @Value("${razorpay.key-id}")
    private String razorpayKeyId;

    @Value("${razorpay.key-secret}")
    private String razorpayKeySecret;

    private RazorpayClient razorpayClient;

    @PostConstruct
    public void init() {
        if (razorpayKeyId == null || razorpayKeyId.isBlank() || razorpayKeyId.contains("placeholder")) {
            log.warn("Razorpay key not configured. Payment features will not work.");
            return;
        }
        try {
            razorpayClient = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
            log.info("Razorpay client initialized successfully");
        } catch (RazorpayException e) {
            log.error("Failed to initialize Razorpay client: {}", e.getMessage());
        }
    }

    @Transactional
    public PaymentResponse createOrder(PaymentRequest request, User user) {
        Booking booking = bookingService.getBookingEntity(request.getBookingId());

        if (!booking.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You can only pay for your own bookings");
        }

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new BadRequestException("Payment can only be made for pending bookings");
        }

        if (paymentRepository.findByBookingId(booking.getId()).isPresent()) {
            throw new BadRequestException("Payment already exists for this booking");
        }

        if (razorpayClient == null) {
            throw new BadRequestException("Payment gateway not configured. Please contact support.");
        }

        try {
            // Razorpay expects amount in paise (1 INR = 100 paise)
            long amountInPaise = booking.getTotalAmount().multiply(BigDecimal.valueOf(100)).longValue();

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "booking_" + booking.getId());
            orderRequest.put("notes", new JSONObject().put("booking_id", booking.getId().toString()));

            Order razorpayOrder = razorpayClient.orders.create(orderRequest);
            String orderId = razorpayOrder.get("id");

            Payment payment = Payment.builder()
                    .booking(booking)
                    .amount(booking.getTotalAmount())
                    .currency("INR")
                    .transactionId(orderId)
                    .status(PaymentStatus.PENDING)
                    .build();

            payment = paymentRepository.save(payment);

            return PaymentResponse.builder()
                    .id(payment.getId())
                    .bookingId(booking.getId())
                    .amount(payment.getAmount())
                    .currency(payment.getCurrency())
                    .transactionId(orderId)
                    .razorpayKeyId(razorpayKeyId)
                    .status(payment.getStatus())
                    .createdAt(payment.getCreatedAt())
                    .build();

        } catch (RazorpayException e) {
            log.error("Razorpay order creation failed: {}", e.getMessage());
            throw new BadRequestException("Payment processing failed: " + e.getMessage());
        }
    }

    @Transactional
    public PaymentResponse verifyPayment(PaymentVerifyRequest request, User user) {
        Payment payment = paymentRepository.findByTransactionId(request.getRazorpayOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment", "orderId", request.getRazorpayOrderId()));

        Booking booking = payment.getBooking();
        if (!booking.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You can only verify your own payments");
        }

        // Verify signature: SHA256(orderId + "|" + paymentId, keySecret)
        String payload = request.getRazorpayOrderId() + "|" + request.getRazorpayPaymentId();
        String expectedSignature = hmacSha256(payload, razorpayKeySecret);

        if (!expectedSignature.equals(request.getRazorpaySignature())) {
            payment.setStatus(PaymentStatus.FAILED);
            paymentRepository.save(payment);
            bookingService.failBooking(booking.getId());
            throw new BadRequestException("Payment verification failed — invalid signature");
        }

        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setPaymentMethod(request.getRazorpayPaymentId());
        paymentRepository.save(payment);

        bookingService.confirmBooking(booking.getId());
        log.info("Payment verified and booking confirmed: {}", booking.getId());

        return mapToResponse(payment);
    }

    @Transactional
    public PaymentResponse refundPayment(Long bookingId, User user) {
        Payment payment = paymentRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment", "bookingId", bookingId));

        if (payment.getStatus() != PaymentStatus.SUCCESS) {
            throw new BadRequestException("Only successful payments can be refunded");
        }

        Booking booking = payment.getBooking();
        boolean isOwner = booking.getUser().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == Role.ADMIN;
        boolean isStationOwner = booking.getStation().getOwner().getId().equals(user.getId());

        if (!isOwner && !isAdmin && !isStationOwner) {
            throw new BadRequestException("You don't have permission to refund this payment");
        }

        if (razorpayClient == null) {
            throw new BadRequestException("Payment gateway not configured");
        }

        try {
            JSONObject refundRequest = new JSONObject();
            refundRequest.put("amount", payment.getAmount().multiply(BigDecimal.valueOf(100)).longValue());

            razorpayClient.payments.refund(payment.getPaymentMethod(), refundRequest);

            payment.setStatus(PaymentStatus.REFUNDED);
            paymentRepository.save(payment);

            log.info("Refund processed for booking: {}", bookingId);
            return mapToResponse(payment);

        } catch (RazorpayException e) {
            log.error("Razorpay refund failed for booking {}: {}", bookingId, e.getMessage());
            throw new BadRequestException("Refund processing failed: " + e.getMessage());
        }
    }

    public PaymentResponse getPaymentByBookingId(Long bookingId, User user) {
        Payment payment = paymentRepository.findByBookingId(bookingId)
                .orElse(null);
        if (payment == null) {
            return null;
        }

        Booking booking = payment.getBooking();
        boolean isBookingOwner = booking.getUser().getId().equals(user.getId());
        boolean isStationOwner = booking.getStation().getOwner().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == Role.ADMIN;

        if (!isBookingOwner && !isStationOwner && !isAdmin) {
            throw new UnauthorizedException("You don't have access to this payment");
        }

        return mapToResponse(payment);
    }

    private String hmacSha256(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(), "HmacSHA256"));
            byte[] hash = mac.doFinal(data.getBytes());
            StringBuilder hex = new StringBuilder();
            for (byte b : hash) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (Exception e) {
            throw new RuntimeException("Failed to compute HMAC", e);
        }
    }

    private PaymentResponse mapToResponse(Payment payment) {
        return PaymentResponse.builder()
                .id(payment.getId())
                .bookingId(payment.getBooking().getId())
                .amount(payment.getAmount())
                .currency(payment.getCurrency())
                .paymentMethod(payment.getPaymentMethod())
                .transactionId(payment.getTransactionId())
                .status(payment.getStatus())
                .createdAt(payment.getCreatedAt())
                .build();
    }
}
