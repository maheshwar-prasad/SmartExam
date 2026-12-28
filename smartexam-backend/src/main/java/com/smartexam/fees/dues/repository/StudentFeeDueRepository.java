
package com.smartexam.fees.dues.repository;

import com.smartexam.fees.dues.entity.StudentFeeDue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface StudentFeeDueRepository
        extends JpaRepository<StudentFeeDue, Long> {

    boolean existsByAssignmentIdAndBillingPeriod(
            Long assignmentId,
            String billingPeriod
    );

    List<StudentFeeDue>
    findAllByOrganizationIdAndAssignmentFeeStructureAcademicSessionIdAndBillingPeriodOrderByDueDateAsc(
            Long organizationId,
            Long academicSessionId,
            String billingPeriod
    );

    Optional<StudentFeeDue> findByAssignmentIdAndBillingPeriod(
            Long assignmentId,
            String billingPeriod
    );

    @Query(value = """
        SELECT d.*
        FROM student_fee_dues d
        INNER JOIN student_fee_assignments a
            ON a.id = d.student_fee_assignment_id
        WHERE d.organization_id = :orgId
          AND a.enrollment_id = :enrollmentId
          AND (
              :feeStructureId IS NULL
              OR a.fee_structure_id = :feeStructureId
          )
          AND d.active = TRUE
          AND d.status NOT IN ('CANCELLED', 'WAIVED')
          AND d.period_end >= :effectiveFrom
          AND (
              :effectiveTo IS NULL
              OR d.period_start <= :effectiveTo
          )
        ORDER BY d.period_start ASC, d.id ASC
        FOR UPDATE
        """, nativeQuery = true)
    List<StudentFeeDue> findEligibleForConcessionForUpdate(
            @Param("orgId") Long organizationId,
            @Param("enrollmentId") Long enrollmentId,
            @Param("feeStructureId") Long feeStructureId,
            @Param("effectiveFrom") LocalDate effectiveFrom,
            @Param("effectiveTo") LocalDate effectiveTo
    );
}
