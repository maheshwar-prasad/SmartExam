package com.smartexam.fees.concession.credit.repository;
import com.smartexam.fees.concession.credit.entity.ConcessionCreditPaymentAllocation;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
public interface ConcessionCreditPaymentAllocationRepository extends JpaRepository<ConcessionCreditPaymentAllocation, Long> {
    @Query("select coalesce(sum(x.creditedAmount), 0) from ConcessionCreditPaymentAllocation x where x.paymentAllocation.id = :allocationId and x.active = true")
    BigDecimal sumCreditedByPaymentAllocation(@Param("allocationId") Long allocationId);
}
