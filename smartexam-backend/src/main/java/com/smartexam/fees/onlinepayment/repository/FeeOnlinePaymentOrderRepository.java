package com.smartexam.fees.onlinepayment.repository;

import com.smartexam.fees.onlinepayment.entity.FeeOnlinePaymentOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FeeOnlinePaymentOrderRepository extends JpaRepository<FeeOnlinePaymentOrder, Long> {
    Optional<FeeOnlinePaymentOrder> findByRazorpayOrderIdAndOrganizationId(String razorpayOrderId, Long organizationId);

    List<FeeOnlinePaymentOrder> findTop20ByOrganizationIdOrderByCreatedAtDesc(Long organizationId);
}
