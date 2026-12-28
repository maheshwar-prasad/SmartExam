
package com.smartexam.fees.refund.repository;

import com.smartexam.fees.refund.entity.FeeRefundAllocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface FeeRefundAllocationRepository
        extends JpaRepository<FeeRefundAllocation, Long> {

    @Query("""
        select coalesce(sum(ra.allocatedAmount), 0)
        from FeeRefundAllocation ra
        join ra.refund r
        where ra.due.id = :dueId
          and r.payment.id = :paymentId
          and r.status =
              com.smartexam.fees.refund.entity.FeeRefundStatus.PROCESSED
          and ra.active = true
        """)
    BigDecimal sumProcessedRefundByPaymentAndDue(
            @Param("paymentId") Long paymentId,
            @Param("dueId") Long dueId
    );

    @Query("""
        select ra
        from FeeRefundAllocation ra
        join ra.refund r
        where r.payment.id = :paymentId
          and r.status =
              com.smartexam.fees.refund.entity.FeeRefundStatus.PROCESSED
          and ra.active = true
        order by ra.createdAt asc, ra.id asc
        """)
    List<FeeRefundAllocation> findProcessedAllocationsByPaymentId(
            @Param("paymentId") Long paymentId
    );
}
