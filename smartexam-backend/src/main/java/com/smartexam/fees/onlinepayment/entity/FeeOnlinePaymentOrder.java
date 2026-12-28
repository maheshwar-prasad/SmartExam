package com.smartexam.fees.onlinepayment.entity;
import com.smartexam.common.entity.BaseEntity;
import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*;
import lombok.Getter; import lombok.NoArgsConstructor; import lombok.Setter;
import java.math.BigDecimal; import java.time.LocalDateTime;
@Entity
@Table(name="fee_online_payment_orders", uniqueConstraints=@UniqueConstraint(name="uk_fee_online_razorpay_order",columnNames="razorpay_order_id"), indexes={@Index(name="idx_fee_online_org_created",columnList="organization_id, created_at"),@Index(name="idx_fee_online_status",columnList="status")})
@Getter @Setter @NoArgsConstructor
public class FeeOnlinePaymentOrder extends BaseEntity {
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="organization_id",nullable=false) private Organization organization;
 @Column(name="razorpay_order_id",nullable=false,unique=true,length=80) private String razorpayOrderId;
 @Column(name="due_ids_csv",nullable=false,length=4000) private String dueIdsCsv;
 @Column(name="amount",nullable=false,precision=12,scale=2) private BigDecimal amount;
 @Column(name="currency",nullable=false,length=3) private String currency="INR";
 @Enumerated(EnumType.STRING) @Column(name="status",nullable=false,length=20) private FeeOnlinePaymentStatus status=FeeOnlinePaymentStatus.CREATED;
 @Column(name="razorpay_payment_id",length=80) private String razorpayPaymentId;
 @Column(name="fee_payment_id") private Long feePaymentId;
 @Column(name="failure_reason",length=500) private String failureReason;
 @Column(name="verified_at") private LocalDateTime verifiedAt;
}
