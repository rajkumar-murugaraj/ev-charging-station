package com.evcharging.repository;

import com.evcharging.entity.LoyaltyTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LoyaltyTransactionRepository extends JpaRepository<LoyaltyTransaction, Long> {
    Page<LoyaltyTransaction> findByLoyaltyAccountIdOrderByCreatedAtDesc(Long accountId, Pageable pageable);
}
