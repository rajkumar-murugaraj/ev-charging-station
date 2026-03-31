package com.evcharging.dto.response;

import com.evcharging.entity.ChargerType;
import com.evcharging.entity.SlotStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SlotResponse {

    private Long id;
    private String slotNumber;
    private ChargerType chargerType;
    private BigDecimal pricePerHour;
    private SlotStatus status;
    private Long stationId;
}
