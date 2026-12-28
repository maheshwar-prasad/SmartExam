package com.smartexam.hostel.entity;

import com.smartexam.common.entity.BaseEntity;
import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;


@Entity
@Table(name = "hostel_fees", uniqueConstraints = @UniqueConstraint(name = "uk_hostel_fee_month", columnNames = {"organization_id", "allocation_id", "fee_month"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class HostelFee extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "allocation_id", nullable = false)
    private HostelAllocation allocation;
    @Column(name = "student_id", nullable = false)
    private Long studentId;
    @Column(name = "fee_month", nullable = false, length = 7)
    private String feeMonth;
    @Column(name = "amount_due", nullable = false, precision = 10, scale = 2)
    private java.math.BigDecimal amountDue;
    @Column(name = "amount_paid", nullable = false, precision = 10, scale = 2)
    private java.math.BigDecimal amountPaid;
    @Column(name = "due_date")
    private java.time.LocalDate dueDate;
    @Column(name = "paid_on")
    private java.time.LocalDate paidOn;
    @Column(name = "payment_mode", length = 30)
    private String paymentMode;
    @Column(name = "transaction_reference", length = 100)
    private String transactionReference;
    @Column(nullable = false, length = 20)
    private String status;
}
