package com.evcharging.controller;

import com.evcharging.dto.request.PaymentRequest;
import com.evcharging.dto.request.PaymentVerifyRequest;
import com.evcharging.dto.response.PaymentResponse;
import com.evcharging.entity.User;
import com.evcharging.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@Tag(name = "Payments", description = "Payment processing with Razorpay")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/create-order")
    @Operation(summary = "Create a Razorpay order for a booking")
    public ResponseEntity<PaymentResponse> createOrder(
            @Valid @RequestBody PaymentRequest request,
            @AuthenticationPrincipal User user) {
        return new ResponseEntity<>(paymentService.createOrder(request, user), HttpStatus.CREATED);
    }

    @PostMapping("/verify")
    @Operation(summary = "Verify Razorpay payment after checkout")
    public ResponseEntity<PaymentResponse> verifyPayment(
            @Valid @RequestBody PaymentVerifyRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(paymentService.verifyPayment(request, user));
    }

    @PostMapping("/booking/{bookingId}/refund")
    @Operation(summary = "Refund payment for a booking")
    public ResponseEntity<PaymentResponse> refundPayment(
            @PathVariable Long bookingId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(paymentService.refundPayment(bookingId, user));
    }

    @GetMapping("/booking/{bookingId}")
    @Operation(summary = "Get payment details for a booking")
    public ResponseEntity<PaymentResponse> getPaymentByBooking(
            @PathVariable Long bookingId,
            @AuthenticationPrincipal User user) {
        PaymentResponse payment = paymentService.getPaymentByBookingId(bookingId, user);
        if (payment == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(payment);
    }
}
