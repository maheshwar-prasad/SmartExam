package com.smartexam.fees.assignment.service.impl;

import com.smartexam.common.exception.ResourceNotFoundException;

import com.smartexam.fees.assignment.dto.*;
import com.smartexam.fees.assignment.entity.StudentFeeAssignment;
import com.smartexam.fees.assignment.repository.StudentFeeAssignmentRepository;
import com.smartexam.fees.assignment.service.StudentFeeAssignmentService;
import com.smartexam.fees.structure.entity.FeeStructure;
import com.smartexam.fees.structure.repository.FeeStructureRepository;
import com.smartexam.organization.entity.Organization;
import com.smartexam.security.service.CurrentUserService;
import com.smartexam.studentenrollment.entity.StudentEnrollment;
import com.smartexam.studentenrollment.repository.StudentEnrollmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class StudentFeeAssignmentServiceImpl implements StudentFeeAssignmentService {

    private final StudentFeeAssignmentRepository assignmentRepository;
    private final StudentEnrollmentRepository enrollmentRepository;
    private final FeeStructureRepository feeStructureRepository;
    private final CurrentUserService currentUserService;

    @Override
    @Transactional(readOnly = true)
    public List<EligibleStudentResponse> getEligibleStudents(
            Long academicSessionId, Long classRoomId, Long sectionId) {

        Long organizationId = currentUserService.getOrganizationId();
        if (organizationId == null) {
            throw new IllegalStateException("No organization is associated with the logged-in user.");
        }

        return enrollmentRepository.findEligibleForTransfer(
                academicSessionId, classRoomId, sectionId, organizationId, false
        ).stream().map(e -> new EligibleStudentResponse(
                e.getId(),
                e.getStudent().getId(),
                e.getStudent().getFirstName(),
                e.getStudent().getLastName(),
                e.getRollNo(),
                e.getClassRoom().getId(),
                e.getSection().getId(),
                e.getAcademicSession().getId()
        )).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentFeeAssignmentResponse> getAll() {
        Long organizationId = currentUserService.getOrganizationId();
        if (organizationId == null) {
            throw new IllegalStateException("No organization is associated with the logged-in user.");
        }
        return assignmentRepository.findAllByOrganizationIdOrderByIdDesc(organizationId)
                .stream().map(this::toResponse).toList();
    }

    @Override
    public List<StudentFeeAssignmentResponse> assign(StudentFeeAssignmentRequest request) {
        Long organizationId = currentUserService.getOrganizationId();
        if (organizationId == null) {
            throw new IllegalStateException("No organization is associated with the logged-in user.");
        }

        FeeStructure structure = feeStructureRepository
                .findByIdAndOrganizationId(request.getFeeStructureId(), organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Fee Structure", request.getFeeStructureId()));

        if (!Boolean.TRUE.equals(structure.getActive())) {
            throw new IllegalArgumentException("Cannot assign an inactive fee structure.");
        }

        List<StudentFeeAssignmentResponse> created = new ArrayList<>();
        for (Long enrollmentId : request.getEnrollmentIds().stream().distinct().toList()) {
            StudentEnrollment enrollment = enrollmentRepository
                    .findByIdAndOrganizationId(enrollmentId, organizationId)
                    .orElseThrow(() -> new ResourceNotFoundException("Student Enrollment", enrollmentId));

            if (!Boolean.TRUE.equals(enrollment.getActive())) {
                throw new IllegalArgumentException("Enrollment " + enrollmentId + " is inactive.");
            }

            if (!structure.getAcademicSession().getId().equals(enrollment.getAcademicSession().getId())
                    || !structure.getClassRoom().getId().equals(enrollment.getClassRoom().getId())) {
                throw new IllegalArgumentException(
                        "Fee structure does not match the student's academic session and class (enrollment " + enrollmentId + ").");
            }

            if (structure.getSection() != null
                    && !structure.getSection().getId().equals(enrollment.getSection().getId())) {
                throw new IllegalArgumentException(
                        "Fee structure section does not match enrollment " + enrollmentId + ".");
            }

            if (assignmentRepository.existsByEnrollmentIdAndFeeStructureId(enrollmentId, structure.getId())) {
                throw new IllegalArgumentException(
                        "Fee structure is already assigned to enrollment " + enrollmentId + ".");
            }

            Organization organization = structure.getOrganization();
            StudentFeeAssignment assignment = new StudentFeeAssignment();
            assignment.setOrganization(organization);
            assignment.setEnrollment(enrollment);
            assignment.setFeeStructure(structure);
            assignment.setAssignedAmount(structure.getAmount());
            assignment.setAssignedOn(LocalDate.now());
            assignment.setActive(true);

            created.add(toResponse(assignmentRepository.save(assignment)));
        }
        return created;
    }

    private StudentFeeAssignmentResponse toResponse(StudentFeeAssignment assignment) {
        StudentEnrollment enrollment = assignment.getEnrollment();
        String studentName = (enrollment.getStudent().getFirstName() + " "
                + enrollment.getStudent().getLastName()).trim();

        return new StudentFeeAssignmentResponse(
                assignment.getId(),
                enrollment.getId(),
                enrollment.getStudent().getId(),
                studentName,
                enrollment.getRollNo(),
                assignment.getFeeStructure().getId(),
                assignment.getFeeStructure().getName(),
                assignment.getFeeStructure().getFeeCategory().getName(),
                enrollment.getAcademicSession().getId(),
                assignment.getFeeStructure().getAcademicSession().getName(),
                assignment.getAssignedAmount(),
                assignment.getAssignedOn(),
                assignment.getActive()
        );
    }
}
