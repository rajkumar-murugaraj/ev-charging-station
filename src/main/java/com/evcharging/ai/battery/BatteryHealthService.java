package com.evcharging.ai.battery;

import com.evcharging.dto.request.BatteryHealthRequest;
import com.evcharging.dto.response.BatteryHealthResponse;
import com.evcharging.dto.response.BatteryHealthResponse.ChargingPattern;
import com.evcharging.entity.ChargerType;
import com.evcharging.entity.User;
import com.evcharging.repository.BookingRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@Slf4j
public class BatteryHealthService {

    private final BookingRepository bookingRepository;
    private final ChatClient.Builder chatClientBuilder;
    private final boolean aiEnabled;

    public BatteryHealthService(BookingRepository bookingRepository, ChatClient.Builder chatClientBuilder,
                                @Value("${spring.ai.openai.api-key:}") String apiKey) {
        this.bookingRepository = bookingRepository;
        this.chatClientBuilder = chatClientBuilder;
        this.aiEnabled = apiKey != null && !apiKey.isBlank() && !apiKey.startsWith("sk-placeholder");
    }

    public BatteryHealthResponse analyze(BatteryHealthRequest request, User user) {
        // 1. Analyze user's charging patterns from booking history
        ChargingPattern pattern = analyzeChargingPattern(user);

        // 2. Calculate estimated battery health
        double healthEstimate = estimateBatteryHealth(request);
        String healthStatus = getHealthStatus(healthEstimate);

        // 3. Determine optimal charge range based on vehicle + conditions
        String optimalRange = calculateOptimalRange(request);

        // 4. Recommend charger type
        String recommendedCharger = recommendChargerType(request);

        // 5. Generate practical tips
        List<String> tips = generateTips(request, pattern);

        // 6. AI deep analysis
        String aiAnalysis = generateAiAnalysis(request, pattern, healthEstimate);

        return BatteryHealthResponse.builder()
                .vehicleModel(request.getVehicleModel())
                .estimatedBatteryHealth(Math.round(healthEstimate * 10.0) / 10.0)
                .healthStatus(healthStatus)
                .optimalChargeRange(optimalRange)
                .recommendedChargerType(recommendedCharger)
                .tips(tips)
                .aiAnalysis(aiAnalysis)
                .chargingPattern(pattern)
                .build();
    }

    private ChargingPattern analyzeChargingPattern(User user) {
        List<Object[]> chargerPrefs = bookingRepository.findPreferredChargerTypes(user.getId());
        List<Object[]> visitedStations = bookingRepository.findMostVisitedStations(user.getId());

        int totalCharges = visitedStations.stream()
                .mapToInt(row -> ((Number) row[1]).intValue())
                .sum();

        String mostUsedCharger = chargerPrefs.isEmpty()
                ? "N/A"
                : ((ChargerType) chargerPrefs.get(0)[0]).name();

        String habit;
        if (totalCharges > 20) habit = "Frequent charger";
        else if (totalCharges > 5) habit = "Regular charger";
        else habit = "Occasional charger";

        return ChargingPattern.builder()
                .totalCharges(totalCharges)
                .mostUsedChargerType(mostUsedCharger)
                .averageChargeAmount(0.0)
                .chargingHabit(habit)
                .build();
    }

    private double estimateBatteryHealth(BatteryHealthRequest request) {
        double health = 100.0;

        // Age degradation (~2-3% per year)
        if (request.getVehicleAgeMonths() != null) {
            double years = request.getVehicleAgeMonths() / 12.0;
            health -= years * 2.5;
        }

        // Temperature impact
        if (request.getCurrentTemperatureCelsius() != null) {
            double temp = request.getCurrentTemperatureCelsius();
            if (temp > 40) health -= 3.0;
            else if (temp < -10) health -= 4.0;
            else if (temp < 0) health -= 2.0;
        }

        // Heavy usage impact
        if (request.getAverageDailyKm() != null && request.getAverageDailyKm() > 100) {
            health -= (request.getAverageDailyKm() - 100) * 0.02;
        }

        // Frequent fast charging impact
        if ("daily".equalsIgnoreCase(request.getChargingFrequency())) {
            health -= 2.0;
        }

        return Math.max(50.0, Math.min(100.0, health));
    }

    private String getHealthStatus(double health) {
        if (health >= 90) return "EXCELLENT";
        if (health >= 80) return "GOOD";
        if (health >= 70) return "FAIR";
        if (health >= 60) return "DEGRADED";
        return "POOR";
    }

    private String calculateOptimalRange(BatteryHealthRequest request) {
        // Best practice: keep between 20-80% for longevity
        if (request.getCurrentTemperatureCelsius() != null && request.getCurrentTemperatureCelsius() < 0) {
            return "25% - 85%";
        }
        if (request.getAverageDailyKm() != null && request.getAverageDailyKm() > 150) {
            return "15% - 90%";
        }
        return "20% - 80%";
    }

    private String recommendChargerType(BatteryHealthRequest request) {
        if (request.getBatteryCapacityKwh() != null && request.getBatteryCapacityKwh() > 60) {
            return "DC_FAST — Your large battery benefits from fast charging, but limit to 80% to preserve health.";
        }
        if (request.getCurrentTemperatureCelsius() != null && request.getCurrentTemperatureCelsius() < 5) {
            return "AC_FAST — Gentler on battery in cold weather. Pre-condition battery before DC fast charging.";
        }
        if (request.getVehicleAgeMonths() != null && request.getVehicleAgeMonths() > 48) {
            return "AC_FAST — Recommended for older batteries to reduce degradation from frequent fast charging.";
        }
        return "DC_FAST for quick top-ups, AC_FAST for daily charging — balances speed and battery health.";
    }

    private List<String> generateTips(BatteryHealthRequest request, ChargingPattern pattern) {
        List<String> tips = new ArrayList<>();

        tips.add("Keep your battery between 20-80% for optimal longevity — avoid full charges unless needed for long trips.");

        if (request.getCurrentTemperatureCelsius() != null) {
            if (request.getCurrentTemperatureCelsius() > 35) {
                tips.add("High temperature detected! Park in shade when charging and avoid fast charging during peak heat.");
            }
            if (request.getCurrentTemperatureCelsius() < 5) {
                tips.add("Cold weather reduces range by 20-30%. Pre-condition your battery while plugged in before driving.");
            }
        }

        if ("DC_FAST".equals(pattern.getMostUsedChargerType())) {
            tips.add("You use DC fast charging frequently. Consider mixing in AC charging sessions to reduce battery stress.");
        }

        if (request.getAverageDailyKm() != null && request.getAverageDailyKm() > 100) {
            tips.add("High daily mileage detected. Plan charging stops to avoid deep discharges below 10%.");
        }

        if (request.getVehicleAgeMonths() != null && request.getVehicleAgeMonths() > 36) {
            tips.add("Your vehicle is over 3 years old. Consider a battery health check at your service center.");
        }

        tips.add("Charge during off-peak hours (10 PM - 6 AM) for better rates and grid friendliness.");

        return tips;
    }

    private String generateAiAnalysis(BatteryHealthRequest request, ChargingPattern pattern, double healthEstimate) {
        if (!aiEnabled) {
            return String.format("Your %s battery health is estimated at %.1f%% (%s). " +
                    "Follow the tips above to maintain optimal battery performance.",
                    request.getVehicleModel(), healthEstimate, getHealthStatus(healthEstimate));
        }
        try {
            String prompt = String.format("""
                    You are an EV battery health expert. Analyze this user's EV charging profile:

                    Vehicle: %s
                    Battery: %.0f kWh, currently at %.0f%%
                    Estimated health: %.1f%%
                    Temperature: %s°C
                    Daily driving: %s km
                    Vehicle age: %s months
                    Charging frequency: %s
                    Total charges on platform: %d
                    Most used charger: %s

                    Provide a personalized 3-4 sentence analysis covering:
                    1. Battery health assessment
                    2. How their charging habits affect battery life
                    3. One specific actionable recommendation for their situation
                    Be direct and practical.
                    """,
                    request.getVehicleModel(),
                    request.getBatteryCapacityKwh() != null ? request.getBatteryCapacityKwh() : 60,
                    request.getCurrentBatteryPercent() != null ? request.getCurrentBatteryPercent() : 50,
                    healthEstimate,
                    request.getCurrentTemperatureCelsius() != null ? request.getCurrentTemperatureCelsius() : "N/A",
                    request.getAverageDailyKm() != null ? request.getAverageDailyKm() : "N/A",
                    request.getVehicleAgeMonths() != null ? request.getVehicleAgeMonths() : "N/A",
                    request.getChargingFrequency() != null ? request.getChargingFrequency() : "N/A",
                    pattern.getTotalCharges(),
                    pattern.getMostUsedChargerType());

            return chatClientBuilder.build()
                    .prompt()
                    .user(prompt)
                    .call()
                    .content();
        } catch (Exception e) {
            log.warn("Failed to generate AI battery analysis: {}", e.getMessage());
            return String.format("Your %s battery health is estimated at %.1f%% (%s). " +
                    "Follow the tips above to maintain optimal battery performance.",
                    request.getVehicleModel(), healthEstimate, getHealthStatus(healthEstimate));
        }
    }
}
