package com.smartexam.fees.collection.entity;

import com.smartexam.common.entity.BaseEntity;
import com.smartexam.fees.dues.entity.StudentFeeDue;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "fee_payment_allocations",
       uniqueConstraints = @UniqueConstraint(name = "uk_fee_payment_due", columnNames = {"payment_id", "student_fee_due_id"}),
       indexes = @Index(name = "idx_fee_allocation_due", columnList = "student_fee_due_id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class FeePaymentAllocation extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "payment_id", nullable = false)
    private FeePayment payment;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_fee_due_id", nullable = false)
    private StudentFeeDue due;

    @Column(name = "allocated_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal allocatedAmount;
}
