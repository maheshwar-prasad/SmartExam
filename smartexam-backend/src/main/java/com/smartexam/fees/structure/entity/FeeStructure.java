package com.smartexam.fees.structure.entity;

import com.smartexam.academic.entity.AcademicSession;
import com.smartexam.classroom.entity.ClassRoom;
import com.smartexam.common.entity.BaseEntity;
import com.smartexam.fees.category.entity.FeeCategory;
import com.smartexam.fees.category.enums.FeeFrequency;
import com.smartexam.organization.entity.Organization;
import com.smartexam.section.entity.Section;
import com.smartexam.fees.structure.enums.LateFeeType;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.AllArgsConstructor;
import lombok.experimental.SuperBuilder;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "fee_structures", indexes = {
    @Index(name = "idx_fee_structure_org", columnList = "organization_id"),
    @Index(name = "idx_fee_structure_session", columnList = "academic_session_id"),
    @Index(name = "idx_fee_structure_category", columnList = "fee_category_id"),
    @Index(name = "idx_fee_structure_classroom", columnList = "class_room_id"),
    @Index(name = "idx_fee_structure_active", columnList = "active")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class FeeStructure extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "academic_session_id", nullable = false)
    private AcademicSession academicSession;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "fee_category_id", nullable = false)
    private FeeCategory feeCategory;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "class_room_id", nullable = false)
    private ClassRoom classRoom;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "section_id")
    private Section section;

    @Column(nullable = false, length = 120)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private FeeFrequency frequency;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(name = "due_day", nullable = false)
    private Integer dueDay;

    @Enumerated(EnumType.STRING)
    @Column(name = "late_fee_type", nullable = false, length = 20)
    private LateFeeType lateFeeType;

    @Column(name = "late_fee_value", nullable = false, precision = 12, scale = 2)
    private BigDecimal lateFeeValue;

    @Column(name = "grace_days", nullable = false)
    private Integer graceDays;

    @Column(name = "effective_from")
    private LocalDate effectiveFrom;

    @Column(name = "effective_to")
    private LocalDate effectiveTo;

    @Column(length = 500)
    private String description;
}
