package com.smartexam.fees.refund.entity;

import com.smartexam.common.entity.BaseEntity;
import com.smartexam.fees.collection.entity.FeePayment;
import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "fee_refunds", indexes = {
    @Index(name = "idx_fee_refund_org_created", columnList = "organization_id, created_at"),
    @Index(name = "idx_fee_refund_payment", columnList = "payment_id"),
    @Index(name = "idx_fee_refund_status", columnList = "status")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true, exclude = "allocations")
public class FeeRefund extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "payment_id", nullable = false)
    private FeePayment payment;

    @Column(name = "refund_number", nullable = false, unique = true, length = 40)
    private String refundNumber;

    @Column(name = "amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(name = "reason", nullable = false, length = 500)
    private String reason;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private FeeRefundStatus status = FeeRefundStatus.REQUESTED;

    @Column(name = "decision_notes", length = 500)
    private String decisionNotes;

    @Column(name = "requested_at", nullable = false)
    private LocalDateTime requestedAt;

    @Column(name = "processed_at")
    private LocalDateTime processedAt;

    @Column(name = "requested_by")
    private Long requestedBy;

    @Column(name = "processed_by")
    private Long processedBy;

    @OneToMany(mappedBy = "refund", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<FeeRefundAllocation> allocations = new ArrayList<>();

    public void addAllocation(FeeRefundAllocation allocation) {
        allocations.add(allocation);
        allocation.setRefund(this);
    }
}
