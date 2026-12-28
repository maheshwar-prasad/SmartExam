package com.smartexam.library.entity;
import com.smartexam.common.entity.BaseEntity; import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*; import lombok.*; import lombok.experimental.SuperBuilder; import java.math.BigDecimal; import java.time.LocalDate;
@Entity @Table(name="library_fines") @Getter @Setter @NoArgsConstructor @SuperBuilder
public class LibraryFine extends BaseEntity {
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="organization_id",nullable=false) private Organization organization;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="loan_id",nullable=false) private LibraryLoan loan;
 @Column(name="member_name",nullable=false,length=180) private String memberName;
 @Column(name="days_overdue",nullable=false) private Integer daysOverdue;
 @Column(name="fine_amount",nullable=false,precision=12,scale=2) private BigDecimal fineAmount;
 @Column(name="paid_amount",nullable=false,precision=12,scale=2) private BigDecimal paidAmount;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private FineStatus status;
 public enum FineStatus { UNPAID, PARTIALLY_PAID, PAID, WAIVED }
}
