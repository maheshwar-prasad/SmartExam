package com.smartexam.fees.refund.entity;
import com.smartexam.common.entity.BaseEntity;
import com.smartexam.fees.dues.entity.StudentFeeDue;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
@Entity
@Table(name = "fee_refund_allocations", uniqueConstraints = @UniqueConstraint(name = "uk_refund_due", columnNames = {"refund_id", "student_fee_due_id"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @EqualsAndHashCode(callSuper = true)
public class FeeRefundAllocation extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "refund_id", nullable = false)
    private FeeRefund refund;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "student_fee_due_id", nullable = false)
    private StudentFeeDue due;
    @Column(name = "allocated_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal allocatedAmount;
}
