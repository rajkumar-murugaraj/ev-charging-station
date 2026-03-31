package com.evcharging.ai.chatbot;

import com.evcharging.ai.demand.DemandPredictionService;
import com.evcharging.dto.response.*;
import com.evcharging.entity.User;
import com.evcharging.service.BookingService;
import com.evcharging.service.SlotService;
import com.evcharging.service.StationService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.TimeUnit;

@Service
@Slf4j
public class ChatbotService {

    private final ChatClient.Builder chatClientBuilder;
    private final StationService stationService;
    private final SlotService slotService;
    private final BookingService bookingService;
    private final DemandPredictionService demandPredictionService;
    private final ObjectMapper objectMapper;
    private final boolean aiEnabled;

    public ChatbotService(ChatClient.Builder chatClientBuilder, StationService stationService,
                          SlotService slotService, BookingService bookingService,
                          DemandPredictionService demandPredictionService, ObjectMapper objectMapper,
                          @Value("${spring.ai.openai.api-key:}") String apiKey) {
        this.chatClientBuilder = chatClientBuilder;
        this.stationService = stationService;
        this.slotService = slotService;
        this.bookingService = bookingService;
        this.demandPredictionService = demandPredictionService;
        this.objectMapper = objectMapper;
        this.aiEnabled = apiKey != null && !apiKey.isBlank() && !apiKey.startsWith("sk-placeholder");
    }

    // TTL-based conversation history — sessions expire after 30 minutes of inactivity
    private final Cache<String, List<ChatMessage>> conversationHistory = Caffeine.newBuilder()
            .maximumSize(1000)
            .expireAfterAccess(30, TimeUnit.MINUTES)
            .build();

    private static final int MAX_HISTORY = 20;

    private static final String SYSTEM_PROMPT = """
            You are an intelligent EV charging assistant for our EV Charging Station Booking platform. \
            You help users with:
            1. Finding nearby charging stations
            2. Checking slot availability at stations
            3. Understanding their bookings
            4. Getting demand forecasts for stations
            5. Answering general EV charging questions

            When the user asks to find stations, search for stations, check availability, or get demand info, \
            use the available data provided in the conversation context. \
            Be friendly, concise, and helpful. If you don't have enough information, ask clarifying questions.

            Format station information clearly with name, address, rating, and available slots. \
            When showing prices, always include the currency symbol ($). \
            When showing times, use a human-readable format.
            """;

    public ChatResponse chat(String userMessage, User user, Double latitude, Double longitude) {
        String sessionId = "session-" + user.getId();

        // Get or initialize conversation history (Caffeine cache with TTL)
        List<ChatMessage> history = conversationHistory.get(sessionId, k -> new ArrayList<>());

        // Add user message
        history.add(new ChatMessage("user", userMessage));

        // Detect intent and gather context data
        String contextData = gatherContext(userMessage, user, latitude, longitude);

        // Build prompt with history and context
        String enhancedMessage = buildEnhancedPrompt(userMessage, contextData, history);

        if (!aiEnabled) {
            String fallback = "AI chatbot is currently unavailable — OpenAI API key not configured. " +
                              "Please use the app's search and booking features directly.";
            history.add(new ChatMessage("assistant", fallback));
            return ChatResponse.builder()
                    .message(fallback)
                    .sessionId(sessionId)
                    .timestamp(LocalDateTime.now())
                    .build();
        }

        try {
            String response = chatClientBuilder.build()
                    .prompt()
                    .system(SYSTEM_PROMPT)
                    .user(enhancedMessage)
                    .call()
                    .content();

            // Add assistant response to history
            history.add(new ChatMessage("assistant", response));

            // Trim history if too long
            if (history.size() > MAX_HISTORY) {
                history.subList(0, history.size() - MAX_HISTORY).clear();
            }

            return ChatResponse.builder()
                    .message(response)
                    .sessionId(sessionId)
                    .timestamp(LocalDateTime.now())
                    .build();

        } catch (Exception e) {
            log.error("Chatbot error: {}", e.getMessage());
            String fallback = "I'm sorry, I'm having trouble processing your request right now. " +
                              "Please try again in a moment or use the app's search features directly.";
            return ChatResponse.builder()
                    .message(fallback)
                    .sessionId(sessionId)
                    .timestamp(LocalDateTime.now())
                    .build();
        }
    }

    public void clearHistory(User user) {
        String sessionId = "session-" + user.getId();
        conversationHistory.invalidate(sessionId);
    }

    private String gatherContext(String message, User user, Double lat, Double lng) {
        StringBuilder context = new StringBuilder();
        String lowerMessage = message.toLowerCase();

        try {
            // Intent: Find nearby stations
            if (containsAny(lowerMessage, "find", "nearby", "close", "near me", "station", "search", "where")) {
                if (lat != null && lng != null) {
                    List<StationResponse> nearby = stationService.findNearbyStations(lat, lng, 20.0);
                    if (!nearby.isEmpty()) {
                        context.append("\n[NEARBY STATIONS DATA]\n");
                        for (StationResponse s : nearby.subList(0, Math.min(5, nearby.size()))) {
                            context.append(String.format("- %s | Address: %s | Rating: %.1f | Available: %d/%d slots\n",
                                    s.getName(), s.getAddress(),
                                    s.getAverageRating() != null ? s.getAverageRating() : 0.0,
                                    s.getAvailableSlots(), s.getTotalSlots()));
                        }
                    }
                }

                // Also try keyword search
                String keyword = extractKeyword(lowerMessage);
                if (keyword != null) {
                    var searchResults = stationService.searchStations(keyword, PageRequest.of(0, 5));
                    if (searchResults.hasContent()) {
                        context.append("\n[SEARCH RESULTS]\n");
                        for (StationResponse s : searchResults.getContent()) {
                            context.append(String.format("- %s | Address: %s | Rating: %.1f | Available: %d/%d slots\n",
                                    s.getName(), s.getAddress(),
                                    s.getAverageRating() != null ? s.getAverageRating() : 0.0,
                                    s.getAvailableSlots(), s.getTotalSlots()));
                        }
                    }
                }
            }

            // Intent: Check availability / slots
            if (containsAny(lowerMessage, "available", "availability", "slot", "charger", "open")) {
                Long stationId = extractStationId(lowerMessage);
                if (stationId != null) {
                    List<SlotResponse> slots = slotService.getSlotsByStation(stationId);
                    context.append(String.format("\n[SLOTS FOR STATION %d]\n", stationId));
                    for (SlotResponse slot : slots) {
                        context.append(String.format("- Slot %s | Type: %s | Price: $%s/hr | Status: %s\n",
                                slot.getSlotNumber(), slot.getChargerType(),
                                slot.getPricePerHour(), slot.getStatus()));
                    }
                }
            }

            // Intent: Bookings
            if (containsAny(lowerMessage, "booking", "reservation", "my booking", "booked", "appointment")) {
                var bookings = bookingService.getUserBookings(user.getId(), PageRequest.of(0, 5));
                if (bookings.hasContent()) {
                    context.append("\n[YOUR RECENT BOOKINGS]\n");
                    for (BookingResponse b : bookings.getContent()) {
                        context.append(String.format("- Booking #%d | Station: %s | Slot: %s | %s to %s | Status: %s | Amount: $%s\n",
                                b.getId(), b.getStationName(), b.getSlotNumber(),
                                b.getStartTime(), b.getEndTime(), b.getStatus(), b.getTotalAmount()));
                    }
                }
            }

            // Intent: Demand forecast
            if (containsAny(lowerMessage, "demand", "busy", "peak", "crowd", "forecast", "when should")) {
                Long stationId = extractStationId(lowerMessage);
                if (stationId != null) {
                    DemandForecastResponse forecast = demandPredictionService.getForecast(stationId);
                    context.append(String.format("\n[DEMAND FORECAST FOR STATION %d]\n", stationId));
                    context.append(String.format("Overall demand: %s\n", forecast.getOverallDemandLevel()));
                    context.append("Peak hours: ");
                    forecast.getHourlyForecast().stream()
                            .filter(h -> h.getDemandScore() >= 0.6)
                            .forEach(h -> context.append(String.format("%d:00 (%.0f%%), ", h.getHour(), h.getDemandScore() * 100)));
                    context.append("\n");
                }
            }

        } catch (Exception e) {
            log.warn("Error gathering context for chatbot: {}", e.getMessage());
        }

        return context.toString();
    }

    private String buildEnhancedPrompt(String userMessage, String contextData, List<ChatMessage> history) {
        StringBuilder prompt = new StringBuilder();

        // Add recent conversation history
        if (history.size() > 1) {
            prompt.append("[CONVERSATION HISTORY]\n");
            int start = Math.max(0, history.size() - 6);
            for (int i = start; i < history.size() - 1; i++) {
                ChatMessage msg = history.get(i);
                prompt.append(String.format("%s: %s\n", msg.role().toUpperCase(), msg.content()));
            }
            prompt.append("\n");
        }

        // Add context data if available
        if (!contextData.isEmpty()) {
            prompt.append("[RELEVANT DATA FROM OUR SYSTEM]\n");
            prompt.append(contextData);
            prompt.append("\n");
        }

        // Add current user message
        prompt.append("[CURRENT USER MESSAGE]\n");
        prompt.append(userMessage);

        return prompt.toString();
    }

    private boolean containsAny(String text, String... keywords) {
        for (String keyword : keywords) {
            if (text.contains(keyword)) return true;
        }
        return false;
    }

    private String extractKeyword(String message) {
        // Remove common filler words and extract meaningful search terms
        String cleaned = message.replaceAll("\\b(find|search|show|get|me|the|a|an|for|near|nearby|stations?|at|in|please|can|you|i|want|to|look|looking)\\b", "").trim();
        if (cleaned.length() > 2) {
            return cleaned.split("\\s+")[0]; // Return first meaningful word
        }
        return null;
    }

    private Long extractStationId(String message) {
        // Try to extract station ID from message (e.g., "station 1", "station #5")
        java.util.regex.Matcher matcher = java.util.regex.Pattern.compile("station\\s*#?(\\d+)").matcher(message);
        if (matcher.find()) {
            return Long.parseLong(matcher.group(1));
        }
        return null;
    }

    private record ChatMessage(String role, String content) {}
}
