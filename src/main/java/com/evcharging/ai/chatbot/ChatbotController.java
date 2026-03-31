package com.evcharging.ai.chatbot;

import com.evcharging.dto.request.ChatRequest;
import com.evcharging.dto.response.ChatResponse;
import com.evcharging.entity.User;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai/chat")
@RequiredArgsConstructor
@Tag(name = "AI - Chatbot", description = "AI-powered conversational assistant using OpenAI GPT")
public class ChatbotController {

    private final ChatbotService chatbotService;

    @PostMapping
    @PreAuthorize("hasAnyRole('USER', 'STATION_OWNER', 'ADMIN')")
    @Operation(summary = "Send a message to the AI chatbot",
               description = "Chat with the AI assistant about stations, bookings, availability, and EV charging")
    public ResponseEntity<ChatResponse> chat(
            @Valid @RequestBody ChatRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(
                chatbotService.chat(request.getMessage(), user, request.getLatitude(), request.getLongitude()));
    }

    @DeleteMapping("/history")
    @PreAuthorize("hasAnyRole('USER', 'STATION_OWNER', 'ADMIN')")
    @Operation(summary = "Clear chat history",
               description = "Clears the conversation history for the current user's chat session")
    public ResponseEntity<Void> clearHistory(@AuthenticationPrincipal User user) {
        chatbotService.clearHistory(user);
        return ResponseEntity.noContent().build();
    }
}
