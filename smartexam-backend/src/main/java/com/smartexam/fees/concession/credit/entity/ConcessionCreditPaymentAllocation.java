package com.smartexam.fees.concession.credit.entity;

import com.smartexam.common.entity.BaseEntity;
import com.smartexam.fees.collection.entity.FeePaymentAllocation;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

/**
 * Identifies the exact payment allocation(s) that funded a due for which
 * a post-payment concession credit is being issued.
 */
@Entity
@Table(name = "fee_concession_credit_payment_allocations",
       uniqueConstraints = @UniqueConstraint(
           name = "uk_concession_credit_payment_allocation",
           columnNames = {"concession_credit_id", "fee_payment_allocation_id"}
       ),
       indexes = @Index(name = "idx_concession_credit_payment_allocation_credit",
                        columnList = "concession_credit_id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class ConcessionCreditPaymentAllocation extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "concession_credit_id", nullable = false)
    private ConcessionCredit credit;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "fee_payment_allocation_id", nullable = false)
    private FeePaymentAllocation paymentAllocation;

    @Column(name = "credited_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal creditedAmount;
}
