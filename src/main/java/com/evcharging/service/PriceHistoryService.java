package com.evcharging.service;

import com.evcharging.dto.response.PriceHistoryResponse;
import com.evcharging.entity.ChargingSlot;
import com.evcharging.entity.PriceHistory;
import com.evcharging.entity.Station;
import com.evcharging.repository.PriceHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PriceHistoryService {
    private final PriceHistoryRepository priceHistoryRepository;

    public void recordPrice(ChargingSlot slot, Station station, BigDecimal price, double multiplier, String demandLevel) {
        PriceHistory ph = PriceHistory.builder()
                .slot(slot).station(station).price(price).multiplier(multiplier)
                .demandLevel(demandLevel).recordedAt(LocalDateTime.now()).build();
        priceHistoryRepository.save(ph);
    }

    public List<PriceHistoryResponse> getStationHistory(Long stationId, int days) {
        LocalDateTime after = LocalDateTime.now().minusDays(days);
        return priceHistoryRepository.findByStationIdAndRecordedAtAfterOrderByRecordedAtAsc(stationId, after)
                .stream().map(this::mapToResponse).toList();
    }

    public List<PriceHistoryResponse> getSlotHistory(Long slotId, int days) {
        LocalDateTime after = LocalDateTime.now().minusDays(days);
        return priceHistoryRepository.findBySlotIdAndRecordedAtAfterOrderByRecordedAtAsc(slotId, after)
                .stream().map(this::mapToResponse).toList();
    }

    private PriceHistoryResponse mapToResponse(PriceHistory ph) {
        return PriceHistoryResponse.builder()
                .slotId(ph.getSlot().getId()).price(ph.getPrice()).multiplier(ph.getMultiplier())
                .demandLevel(ph.getDemandLevel()).recordedAt(ph.getRecordedAt()).build();
    }
}
