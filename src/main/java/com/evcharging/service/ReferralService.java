package com.evcharging.service;

import com.evcharging.dto.response.ReferralResponse;
import com.evcharging.entity.Referral;
import com.evcharging.entity.ReferralStatus;
import com.evcharging.entity.User;
import com.evcharging.exception.BadRequestException;
import com.evcharging.repository.ReferralRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ReferralService {

    private final ReferralRepository referralRepository;
    private final LoyaltyService loyaltyService;

    public ReferralResponse getOrCreateReferral(User user) {
        Referral referral = referralRepository.findByReferrerId(user.getId())
                .orElseGet(() -> {
                    Referral r = Referral.builder()
                            .referrer(user)
                            .referralCode(generateCode())
                            .build();
                    return referralRepository.save(r);
                });
        return mapToResponse(referral);
    }

    public List<ReferralResponse> getReferrals(User user) {
        return referralRepository.findByReferrerIdAndStatus(user.getId(), ReferralStatus.COMPLETED)
                .stream().map(this::mapToResponse).toList();
    }

    @Transactional
    public ReferralResponse applyReferralCode(String code, User referee) {
        Referral referral = referralRepository.findByReferralCode(code)
                .orElseThrow(() -> new BadRequestException("Invalid referral code"));

        if (referral.getReferrer().getId().equals(referee.getId())) {
            throw new BadRequestException("You cannot use your own referral code");
        }
        if (referral.getStatus() == ReferralStatus.COMPLETED) {
            throw new BadRequestException("This referral code has already been used");
        }

        referral.setReferee(referee);
        referral.setStatus(ReferralStatus.COMPLETED);
        referralRepository.save(referral);

        int bonus = referral.getBonusPoints();
        loyaltyService.earnPoints(referral.getReferrer(), bonus, "Referral bonus - referred " + referee.getName(), referral.getId());
        loyaltyService.earnPoints(referee, bonus, "Welcome bonus - referred by " + referral.getReferrer().getName(), referral.getId());

        return mapToResponse(referral);
    }

    private String generateCode() {
        return "EV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private ReferralResponse mapToResponse(Referral r) {
        return ReferralResponse.builder()
                .id(r.getId())
                .referralCode(r.getReferralCode())
                .bonusPoints(r.getBonusPoints())
                .status(r.getStatus())
                .refereeName(r.getReferee() != null ? r.getReferee().getName() : null)
                .createdAt(r.getCreatedAt())
                .build();
    }
}
