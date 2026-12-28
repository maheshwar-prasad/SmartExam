package com.smartexam.fees.refund.repository;

import com.smartexam.fees.refund.entity.FeeRefund;
import com.smartexam.fees.refund.entity.FeeRefundStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface FeeRefundRepository extends JpaRepository<FeeRefund, Long> {
    List<FeeRefund> findAllByOrganizationIdOrderByCreatedAtDesc(Long organizationId);
    Optional<FeeRefund> findByIdAndOrganizationId(Long id, Long organizationId);
    List<FeeRefund> findAllByPaymentIdAndStatusIn(Long paymentId, List<FeeRefundStatus> statuses);
}
