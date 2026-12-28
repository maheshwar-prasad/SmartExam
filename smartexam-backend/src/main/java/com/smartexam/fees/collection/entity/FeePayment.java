package com.smartexam.fees.collection.entity;

import com.smartexam.common.entity.BaseEntity;
import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "fee_payments",
       uniqueConstraints = @UniqueConstraint(name = "uk_fee_payment_receipt", columnNames = "receipt_number"),
       indexes = @Index(name = "idx_fee_payment_org_paid_at", columnList = "organization_id, paid_at"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true, exclude = "allocations")
public class FeePayment extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @Column(name = "receipt_number", nullable = false, unique = true, length = 40)
    private String receiptNumber;

    @Column(name = "amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_method", nullable = false, length = 24)
    private FeePaymentMethod paymentMethod;

    @Column(name = "transaction_reference", length = 100)
    private String transactionReference;

    @Column(name = "remarks", length = 500)
    private String remarks;

    @Column(name = "paid_at", nullable = false)
    private LocalDateTime paidAt;

    @OneToMany(mappedBy = "payment", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<FeePaymentAllocation> allocations = new ArrayList<>();

    public void addAllocation(FeePaymentAllocation allocation) {
        allocations.add(allocation);
        allocation.setPayment(this);
    }
}
