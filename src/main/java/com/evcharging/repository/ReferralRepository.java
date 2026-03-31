package com.evcharging.repository;

import com.evcharging.entity.Referral;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ReferralRepository extends JpaRepository<Referral, Long> {
    Optional<Referral> findByReferralCode(String referralCode);

    Optional<Referral> findByReferrerId(Long referrerId);
}
