package com.smartexam.fees.assignment.entity;

import com.smartexam.common.entity.BaseEntity;
import com.smartexam.fees.structure.entity.FeeStructure;
import com.smartexam.organization.entity.Organization;
import com.smartexam.studentenrollment.entity.StudentEnrollment;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(
    name = "student_fee_assignments",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_student_fee_assignment_enrollment_structure",
        columnNames = {"enrollment_id", "fee_structure_id"}
    ),
    indexes = {
        @Index(name = "idx_student_fee_assignment_org", columnList = "organization_id"),
        @Index(name = "idx_student_fee_assignment_enrollment", columnList = "enrollment_id"),
        @Index(name = "idx_student_fee_assignment_structure", columnList = "fee_structure_id")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class StudentFeeAssignment extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "enrollment_id", nullable = false)
    private StudentEnrollment enrollment;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "fee_structure_id", nullable = false)
    private FeeStructure feeStructure;

    @Column(name = "assigned_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal assignedAmount;

    @Column(name = "assigned_on", nullable = false)
    private LocalDate assignedOn;

    @Column(nullable = false)
    private Boolean active = true;
}
