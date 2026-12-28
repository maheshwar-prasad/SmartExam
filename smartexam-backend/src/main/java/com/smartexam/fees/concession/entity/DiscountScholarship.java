package com.smartexam.fees.concession.entity;

import com.smartexam.common.entity.BaseEntity;
import com.smartexam.organization.entity.Organization;
import com.smartexam.studentenrollment.entity.StudentEnrollment;
import com.smartexam.fees.structure.entity.FeeStructure;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "fee_concessions", indexes = {
    @Index(name = "idx_fee_concession_org", columnList = "organization_id"),
    @Index(name = "idx_fee_concession_student", columnList = "enrollment_id"),
    @Index(name = "idx_fee_concession_status", columnList = "status")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class DiscountScholarship extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "enrollment_id", nullable = false)
    private StudentEnrollment enrollment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fee_structure_id")
    private FeeStructure feeStructure;

    @Enumerated(EnumType.STRING)
    @Column(name = "concession_type", nullable = false, length = 20)
    private ConcessionType concessionType;

    @Column(name = "title", nullable = false, length = 140)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(name = "value_type", nullable = false, length = 20)
    private ConcessionValueType valueType;

    @Column(name = "concession_value", nullable = false, precision = 12, scale = 2)
    private BigDecimal value;

    @Column(name = "reason", nullable = false, length = 500)
    private String reason;

    @Column(name = "effective_from", nullable = false)
    private LocalDate effectiveFrom;

    @Column(name = "effective_to")
    private LocalDate effectiveTo;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private ConcessionStatus status = ConcessionStatus.PENDING;

    @Column(name = "decision_notes", length = 500)
    private String decisionNotes;

    @Column(name = "decided_at")
    private LocalDateTime decidedAt;

    @Column(name = "decided_by")
    private Long decidedBy;
}
