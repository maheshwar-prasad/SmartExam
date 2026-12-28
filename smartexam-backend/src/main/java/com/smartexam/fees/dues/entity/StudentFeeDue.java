package com.smartexam.fees.dues.entity;

import com.smartexam.common.entity.BaseEntity;
import com.smartexam.fees.assignment.entity.StudentFeeAssignment;
import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "student_fee_dues",
    uniqueConstraints = @UniqueConstraint(name = "uk_fee_due_assignment_period",
        columnNames = {"student_fee_assignment_id", "billing_period"}),
    indexes = {
        @Index(name = "idx_fee_due_org", columnList = "organization_id"),
        @Index(name = "idx_fee_due_period", columnList = "billing_period"),
        @Index(name = "idx_fee_due_status", columnList = "status")
    })
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class StudentFeeDue extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_fee_assignment_id", nullable = false)
    private StudentFeeAssignment assignment;
    @Column(name = "billing_period", nullable = false, length = 7)
    private String billingPeriod;
    @Column(name = "period_start", nullable = false)
    private LocalDate periodStart;
    @Column(name = "period_end", nullable = false)
    private LocalDate periodEnd;
    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;
    @Column(name = "amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;
    @Column(name = "original_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal originalAmount;
    @Column(name = "concession_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal concessionAmount = BigDecimal.ZERO;
    @Column(name = "paid_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal paidAmount = BigDecimal.ZERO;
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 24)
    private FeeDueStatus status = FeeDueStatus.PENDING;
}
