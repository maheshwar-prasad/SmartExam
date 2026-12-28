package com.smartexam.fees.assignment.repository;

import com.smartexam.fees.assignment.entity.StudentFeeAssignment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StudentFeeAssignmentRepository extends JpaRepository<StudentFeeAssignment, Long> {

    boolean existsByEnrollmentIdAndFeeStructureId(Long enrollmentId, Long feeStructureId);

    List<StudentFeeAssignment> findAllByOrganizationIdOrderByIdDesc(Long organizationId);
}
