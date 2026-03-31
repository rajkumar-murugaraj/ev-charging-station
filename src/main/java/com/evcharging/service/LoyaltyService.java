package com.evcharging.service;

import com.evcharging.dto.response.LoyaltyAccountResponse;
import com.evcharging.dto.response.LoyaltyTransactionResponse;
import com.evcharging.entity.*;
import com.evcharging.exception.BadRequestException;
import com.evcharging.repository.LoyaltyAccountRepository;
import com.evcharging.repository.LoyaltyTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class LoyaltyService {
    private final LoyaltyAccountRepository accountRepository;
    private final LoyaltyTransactionRepository transactionRepository;

    public LoyaltyAccountResponse getAccount(User user) {
        LoyaltyAccount account = getOrCreateAccount(user);
        return mapToAccountResponse(account);
    }

    public Page<LoyaltyTransactionResponse> getTransactions(User user, Pageable pageable) {
        LoyaltyAccount account = getOrCreateAccount(user);
        return transactionRepository.findByLoyaltyAccountIdOrderByCreatedAtDesc(account.getId(), pageable)
                .map(this::mapToTransactionResponse);
    }

    @Transactional
    public void earnPoints(User user, int points, String description, Long referenceId) {
        LoyaltyAccount account = getOrCreateAccount(user);
        account.setPointsBalance(account.getPointsBalance() + points);
        account.setLifetimePoints(account.getLifetimePoints() + points);
        account.setTier(calculateTier(account.getLifetimePoints()));
        accountRepository.save(account);

        LoyaltyTransaction tx = LoyaltyTransaction.builder()
                .loyaltyAccount(account).points(points).type(LoyaltyTransactionType.EARNED)
                .description(description).referenceId(referenceId).build();
        transactionRepository.save(tx);
    }

    @Transactional
    public int redeemPoints(User user, int points) {
        LoyaltyAccount account = getOrCreateAccount(user);
        if (account.getPointsBalance() < points) throw new BadRequestException("Insufficient points");
        account.setPointsBalance(account.getPointsBalance() - points);
        accountRepository.save(account);

        LoyaltyTransaction tx = LoyaltyTransaction.builder()
                .loyaltyAccount(account).points(-points).type(LoyaltyTransactionType.REDEEMED)
                .description("Points redeemed").build();
        transactionRepository.save(tx);
        return account.getPointsBalance();
    }

    public int calculatePointsForBooking(BigDecimal amount) {
        return amount.intValue() / 10;
    }

    private LoyaltyAccount getOrCreateAccount(User user) {
        return accountRepository.findByUserId(user.getId()).orElseGet(() -> {
            LoyaltyAccount a = LoyaltyAccount.builder().user(user).build();
            return accountRepository.save(a);
        });
    }

    private LoyaltyTier calculateTier(int lifetimePoints) {
        if (lifetimePoints >= 5000) return LoyaltyTier.PLATINUM;
        if (lifetimePoints >= 2000) return LoyaltyTier.GOLD;
        if (lifetimePoints >= 500) return LoyaltyTier.SILVER;
        return LoyaltyTier.BRONZE;
    }

    private int getNextTierPoints(LoyaltyTier tier, int current) {
        return switch (tier) {
            case BRONZE -> 500 - current;
            case SILVER -> 2000 - current;
            case GOLD -> 5000 - current;
            case PLATINUM -> 0;
        };
    }

    private String getNextTierName(LoyaltyTier tier) {
        return switch (tier) {
            case BRONZE -> "Silver";
            case SILVER -> "Gold";
            case GOLD -> "Platinum";
            case PLATINUM -> "Max Tier";
        };
    }

    private LoyaltyAccountResponse mapToAccountResponse(LoyaltyAccount a) {
        return LoyaltyAccountResponse.builder()
                .id(a.getId()).pointsBalance(a.getPointsBalance()).lifetimePoints(a.getLifetimePoints())
                .tier(a.getTier()).nextTierPoints(getNextTierPoints(a.getTier(), a.getLifetimePoints()))
                .nextTierName(getNextTierName(a.getTier())).build();
    }

    private LoyaltyTransactionResponse mapToTransactionResponse(LoyaltyTransaction tx) {
        return LoyaltyTransactionResponse.builder()
                .id(tx.getId()).points(tx.getPoints()).type(tx.getType())
                .description(tx.getDescription()).referenceId(tx.getReferenceId())
                .createdAt(tx.getCreatedAt()).build();
    }
}
