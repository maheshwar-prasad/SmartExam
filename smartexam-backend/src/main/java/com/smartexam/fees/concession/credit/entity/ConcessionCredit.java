package com.smartexam.fees.concession.credit.entity;

import com.smartexam.common.entity.BaseEntity;
import com.smartexam.fees.collection.entity.FeePayment;
import com.smartexam.fees.concession.entity.DiscountScholarship;
import com.smartexam.fees.dues.entity.StudentFeeDue;
import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "fee_concession_credits", indexes = {
    @Index(name = "idx_concession_credit_org", columnList = "organization_id"),
    @Index(name = "idx_concession_credit_concession", columnList = "concession_id"),
    @Index(name = "idx_concession_credit_payment", columnList = "payment_id"),
    @Index(name = "idx_concession_credit_due", columnList = "student_fee_due_id"),
    @Index(name = "idx_concession_credit_status", columnList = "status")
}, uniqueConstraints = @UniqueConstraint(
    name = "uk_concession_credit_concession_due",
    columnNames = {"concession_id", "student_fee_due_id"}
))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class ConcessionCredit extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "concession_id", nullable = false)
    private DiscountScholarship concession;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_fee_due_id", nullable = false)
    private StudentFeeDue due;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "payment_id")
    private FeePayment originalPayment;

    @OneToMany(mappedBy = "credit", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ConcessionCreditPaymentAllocation> sourceAllocations = new ArrayList<>();

    @Column(name = "credit_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal creditAmount;

    @Column(name = "refunded_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal refundedAmount = BigDecimal.ZERO;

    @Column(name = "applied_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal appliedAmount = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 32)
    private ConcessionCreditStatus status = ConcessionCreditStatus.AVAILABLE;

    @Column(name = "notes", length = 500)
    private String notes;
}
