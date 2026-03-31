package com.evcharging.service;

import com.evcharging.dto.response.SlotResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class SlotAvailabilityService {

    private final SimpMessagingTemplate messagingTemplate;

    public void broadcastSlotUpdate(Long stationId, SlotResponse slotResponse) {
        messagingTemplate.convertAndSend(
                "/topic/station/" + stationId + "/availability",
                slotResponse
        );
    }
}
