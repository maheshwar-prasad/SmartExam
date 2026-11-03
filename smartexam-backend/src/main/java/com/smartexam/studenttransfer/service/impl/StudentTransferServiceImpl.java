
package com.smartexam.studenttransfer.service.impl;

import com.smartexam.academic.entity.AcademicSession;
import com.smartexam.academic.repository.AcademicSessionRepository;
import com.smartexam.classroom.entity.ClassRoom;
import com.smartexam.classroom.repository.ClassRoomRepository;
import com.smartexam.common.enums.EnrollmentStatus;
import com.smartexam.section.entity.Section;
import com.smartexam.section.repository.SectionRepository;
import com.smartexam.security.service.CurrentUserService;
import com.smartexam.studentenrollment.entity.StudentEnrollment;
import com.smartexam.studentenrollment.repository.StudentEnrollmentRepository;
import com.smartexam.studenttransfer.dto.EligibleTransferStudentResponse;
import com.smartexam.studenttransfer.dto.StudentTransferRequest;
import com.smartexam.studenttransfer.dto.StudentTransferResponse;
import com.smartexam.studenttransfer.entity.StudentTransfer;
import com.smartexam.studenttransfer.repository.StudentTransferRepository;
import com.smartexam.studenttransfer.service.StudentTransferService;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StudentTransferServiceImpl
        implements StudentTransferService {

    private final StudentEnrollmentRepository studentEnrollmentRepository;
    private final StudentTransferRepository studentTransferRepository;
    private final AcademicSessionRepository academicSessionRepository;
    private final ClassRoomRepository classRoomRepository;
    private final SectionRepository sectionRepository;
    private final CurrentUserService currentUserService;

    // =========================================================
    // GET ELIGIBLE STUDENTS
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<EligibleTransferStudentResponse> getEligibleStudents(
            Long academicSessionId,
            Long classRoomId,
            Long sectionId) {

        AcademicSession session = getAcademicSession(academicSessionId);
        ClassRoom classRoom = getClassRoom(classRoomId);
        Section section = getSection(sectionId);

        Long organizationId =
                session.getOrganization().getId();

        validateCurrentUserOrganization(organizationId);

        validateSameOrganization(
                organizationId,
                classRoom.getOrganization().getId(),
                section.getOrganization().getId()
        );

        validateSectionClassRoom(section, classRoom);

        boolean isSuperAdmin =
                currentUserService.hasRole("ROLE_SUPER_ADMIN");

        List<StudentEnrollment> enrollments =
                studentEnrollmentRepository.findEligibleForTransfer(
                        academicSessionId,
                        classRoomId,
                        sectionId,
                        isSuperAdmin ? null : organizationId,
                        isSuperAdmin
                );

        return enrollments.stream()
                .peek(enrollment ->
                        validateEnrollmentOrganization(
                                enrollment, organizationId))
                .map(this::toResponse)
                .toList();
    }

    // =========================================================
    // TRANSFER STUDENT
    // =========================================================

    @Override
    @Transactional
    public StudentTransferResponse transferStudent(
            StudentTransferRequest request) {

        if (request.getStudentId() == null
                || request.getSourceAcademicSessionId() == null
                || request.getTargetAcademicSessionId() == null
                || request.getSourceClassRoomId() == null
                || request.getSourceSectionId() == null
                || request.getTargetClassRoomId() == null
                || request.getTargetSectionId() == null) {

            throw new IllegalArgumentException(
                    "Student and source/target transfer details are required.");
        }

        // ---------------------------------------------------------
        // 1. Load source enrollment
        // ---------------------------------------------------------

        StudentEnrollment sourceEnrollment =
                studentEnrollmentRepository
                        .findByStudentIdAndAcademicSessionId(
                                request.getStudentId(),
                                request.getSourceAcademicSessionId()
                        )
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "No enrollment found for student "
                                                + request.getStudentId()
                                                + " in source academic session."
                                )
                        );

        // ---------------------------------------------------------
        // 2. Validate source organization
        // ---------------------------------------------------------

        Long organizationId =
                sourceEnrollment.getAcademicSession()
                        .getOrganization().getId();

        validateCurrentUserOrganization(organizationId);

        validateEnrollmentOrganization(
                sourceEnrollment, organizationId);

        // ---------------------------------------------------------
        // 3. Validate source enrollment details
        // ---------------------------------------------------------

        if (!Boolean.TRUE.equals(sourceEnrollment.getActive())) {
            throw new IllegalArgumentException(
                    "Source enrollment is not active.");
        }

        if (sourceEnrollment.getEnrollmentStatus()
                == EnrollmentStatus.TRANSFERRED) {

            throw new IllegalArgumentException(
                    "Student has already been transferred.");
        }

        if (!sourceEnrollment.getClassRoom().getId()
                .equals(request.getSourceClassRoomId())) {

            throw new IllegalArgumentException(
                    "Student is not enrolled in the specified source class.");
        }

        if (!sourceEnrollment.getSection().getId()
                .equals(request.getSourceSectionId())) {

            throw new IllegalArgumentException(
                    "Student is not enrolled in the specified source section.");
        }

        // ---------------------------------------------------------
        // 4. Load target master data
        // ---------------------------------------------------------

        AcademicSession targetSession =
                getAcademicSession(
                        request.getTargetAcademicSessionId());

        ClassRoom targetClassRoom =
                getClassRoom(
                        request.getTargetClassRoomId());

        Section targetSection =
                getSection(
                        request.getTargetSectionId());

        // ---------------------------------------------------------
        // 5. Validate target organization
        // ---------------------------------------------------------

        validateSameOrganization(
                organizationId,
                targetSession.getOrganization().getId(),
                targetClassRoom.getOrganization().getId(),
                targetSection.getOrganization().getId()
        );

        validateSectionClassRoom(
                targetSection, targetClassRoom);

        // ---------------------------------------------------------
        // 6. Validate target academic session
        // ---------------------------------------------------------

        if (targetClassRoom.getAcademicSession() != null
                && !targetClassRoom.getAcademicSession()
                .getId()
                .equals(targetSession.getId())) {

            throw new IllegalArgumentException(
                    "Target class does not belong to the target academic session.");
        }

        // ---------------------------------------------------------
        // 7. Prevent transfer to the same class/section
        // ---------------------------------------------------------

        if (sourceEnrollment.getAcademicSession().getId()
                .equals(targetSession.getId())
                && sourceEnrollment.getClassRoom().getId()
                .equals(targetClassRoom.getId())
                && sourceEnrollment.getSection().getId()
                .equals(targetSection.getId())) {

            throw new IllegalArgumentException(
                    "Source and target class/section cannot be the same.");
        }

        // ---------------------------------------------------------
        // 8. Same academic session transfer
        // ---------------------------------------------------------

        if (sourceEnrollment.getAcademicSession().getId()
                .equals(targetSession.getId())) {

            return transferWithinSameSession(
                    sourceEnrollment,
                    targetSession,
                    targetClassRoom,
                    targetSection,
                    request
            );
        }

        // ---------------------------------------------------------
        // 9. Cross academic session transfer
        // ---------------------------------------------------------

        return transferToDifferentSession(
                sourceEnrollment,
                targetSession,
                targetClassRoom,
                targetSection,
                request
        );
    }

    // =========================================================
    // SAME SESSION TRANSFER
    // =========================================================

    private StudentTransferResponse transferWithinSameSession(
            StudentEnrollment sourceEnrollment,
            AcademicSession targetSession,
            ClassRoom targetClassRoom,
            Section targetSection,
            StudentTransferRequest request) {

        Long sourceSessionId =
                sourceEnrollment.getAcademicSession().getId();

        String sourceSessionName =
                sourceEnrollment.getAcademicSession().getName();

        Long sourceClassId =
                sourceEnrollment.getClassRoom().getId();

        String sourceClassName =
                sourceEnrollment.getClassRoom().getName();

        Long sourceSectionId =
                sourceEnrollment.getSection().getId();

        String sourceSectionName =
                sourceEnrollment.getSection().getName();

        // Update existing enrollment.
        sourceEnrollment.setClassRoom(targetClassRoom);
        sourceEnrollment.setSection(targetSection);
        sourceEnrollment.setEnrollmentStatus(
                EnrollmentStatus.ACTIVE);
        sourceEnrollment.setActive(true);

        StudentEnrollment updatedEnrollment =
                studentEnrollmentRepository.save(sourceEnrollment);

        // Create transfer history.
        StudentTransfer transfer =
                StudentTransfer.builder()
                        .student(updatedEnrollment.getStudent())
                        .sourceEnrollment(updatedEnrollment)
                        .targetEnrollment(updatedEnrollment)
                        .sourceAcademicSessionId(sourceSessionId)
                        .sourceClassRoomId(sourceClassId)
                        .sourceSectionId(sourceSectionId)
                        .targetAcademicSessionId(targetSession.getId())
                        .targetClassRoomId(targetClassRoom.getId())
                        .targetSectionId(targetSection.getId())
                        .transferDate(request.getTransferDate())
                        .reason(request.getReason())
                        .remarks(request.getRemarks())
                        .build();

        studentTransferRepository.save(transfer);

        return StudentTransferResponse.builder()
                .studentId(updatedEnrollment.getStudent().getId())
                .studentCode(updatedEnrollment.getStudent().getStudentCode())
                .admissionNo(updatedEnrollment.getStudent().getAdmissionNo())
                .studentName(buildStudentName(updatedEnrollment))
                .oldEnrollmentId(updatedEnrollment.getId())
                .newEnrollmentId(updatedEnrollment.getId())
                .sourceAcademicSessionId(sourceSessionId)
                .sourceAcademicSessionName(sourceSessionName)
                .sourceClassRoomId(sourceClassId)
                .sourceClassRoomName(sourceClassName)
                .sourceSectionId(sourceSectionId)
                .sourceSectionName(sourceSectionName)
                .targetAcademicSessionId(targetSession.getId())
                .targetAcademicSessionName(targetSession.getName())
                .targetClassRoomId(targetClassRoom.getId())
                .targetClassRoomName(targetClassRoom.getName())
                .targetSectionId(targetSection.getId())
                .targetSectionName(targetSection.getName())
                .transferDate(request.getTransferDate())
                .reason(request.getReason())
                .remarks(request.getRemarks())
                .status("TRANSFERRED")
                .build();
    }

    // =========================================================
    // CROSS SESSION TRANSFER
    // =========================================================

    private StudentTransferResponse transferToDifferentSession(
            StudentEnrollment sourceEnrollment,
            AcademicSession targetSession,
            ClassRoom targetClassRoom,
            Section targetSection,
            StudentTransferRequest request) {

        boolean alreadyEnrolled =
                studentEnrollmentRepository
                        .existsByStudentIdAndAcademicSessionId(
                                request.getStudentId(),
                                targetSession.getId()
                        );

        if (alreadyEnrolled) {
            throw new IllegalArgumentException(
                    "Student already has an enrollment in the target academic session.");
        }

        // Mark source enrollment as transferred.
        sourceEnrollment.setEnrollmentStatus(
                EnrollmentStatus.TRANSFERRED);

        sourceEnrollment.setActive(false);

        studentEnrollmentRepository.save(sourceEnrollment);

        // Create target enrollment.
        StudentEnrollment targetEnrollment =
                StudentEnrollment.builder()
                        .student(sourceEnrollment.getStudent())
                        .academicSession(targetSession)
                        .classRoom(targetClassRoom)
                        .section(targetSection)
                        .rollNo(sourceEnrollment.getRollNo())
                        .admissionDate(request.getTransferDate())
                        .enrollmentStatus(EnrollmentStatus.ACTIVE)
                        .active(true)
                        .build();

        targetEnrollment =
                studentEnrollmentRepository.save(targetEnrollment);

        // Create transfer history.
        StudentTransfer transfer =
                StudentTransfer.builder()
                        .student(sourceEnrollment.getStudent())
                        .sourceEnrollment(sourceEnrollment)
                        .targetEnrollment(targetEnrollment)
                        .sourceAcademicSessionId(
                                sourceEnrollment.getAcademicSession().getId())
                        .sourceClassRoomId(
                                sourceEnrollment.getClassRoom().getId())
                        .sourceSectionId(
                                sourceEnrollment.getSection().getId())
                        .targetAcademicSessionId(targetSession.getId())
                        .targetClassRoomId(targetClassRoom.getId())
                        .targetSectionId(targetSection.getId())
                        .transferDate(request.getTransferDate())
                        .reason(request.getReason())
                        .remarks(request.getRemarks())
                        .build();

        studentTransferRepository.save(transfer);

        return StudentTransferResponse.builder()
                .studentId(targetEnrollment.getStudent().getId())
                .studentCode(targetEnrollment.getStudent().getStudentCode())
                .admissionNo(targetEnrollment.getStudent().getAdmissionNo())
                .studentName(buildStudentName(targetEnrollment))
                .oldEnrollmentId(sourceEnrollment.getId())
                .newEnrollmentId(targetEnrollment.getId())
                .sourceAcademicSessionId(
                        sourceEnrollment.getAcademicSession().getId())
                .sourceAcademicSessionName(
                        sourceEnrollment.getAcademicSession().getName())
                .sourceClassRoomId(
                        sourceEnrollment.getClassRoom().getId())
                .sourceClassRoomName(
                        sourceEnrollment.getClassRoom().getName())
                .sourceSectionId(
                        sourceEnrollment.getSection().getId())
                .sourceSectionName(
                        sourceEnrollment.getSection().getName())
                .targetAcademicSessionId(targetSession.getId())
                .targetAcademicSessionName(targetSession.getName())
                .targetClassRoomId(targetClassRoom.getId())
                .targetClassRoomName(targetClassRoom.getName())
                .targetSectionId(targetSection.getId())
                .targetSectionName(targetSection.getName())
                .transferDate(request.getTransferDate())
                .reason(request.getReason())
                .remarks(request.getRemarks())
                .status("TRANSFERRED")
                .build();
    }

    // =========================================================
    // ELIGIBLE STUDENT RESPONSE
    // =========================================================

    private EligibleTransferStudentResponse toResponse(
            StudentEnrollment enrollment) {

        return EligibleTransferStudentResponse.builder()
                .studentId(enrollment.getStudent().getId())
                .enrollmentId(enrollment.getId())
                .studentCode(enrollment.getStudent().getStudentCode())
                .admissionNo(enrollment.getStudent().getAdmissionNo())
                .studentName(buildStudentName(enrollment))
                .rollNo(enrollment.getRollNo())
                .academicSessionId(
                        enrollment.getAcademicSession().getId())
                .academicSessionName(
                        enrollment.getAcademicSession().getName())
                .classRoomId(enrollment.getClassRoom().getId())
                .classRoomName(enrollment.getClassRoom().getName())
                .sectionId(enrollment.getSection().getId())
                .sectionName(enrollment.getSection().getName())
                .admissionDate(enrollment.getAdmissionDate())
                .enrollmentStatus(enrollment.getEnrollmentStatus())
                .active(enrollment.getActive())
                .build();
    }

    // =========================================================
    // GET TRANSFER BY ID
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public StudentTransferResponse getById(Long id) {

        StudentTransfer transfer =
                studentTransferRepository.findById(id)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Student transfer not found with id: " + id
                                )
                        );

        validateCurrentUserOrganization(
                transfer.getStudent().getOrganization().getId());

        return toTransferResponse(transfer);
    }

    // =========================================================
    // GET TRANSFERS BY STUDENT ID
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<StudentTransferResponse> getByStudentId(
            Long studentId) {

        List<StudentTransfer> transfers =
                studentTransferRepository
                        .findByStudentIdOrderByTransferDateDesc(studentId);

        // Validate organization before returning any transfer history.
        for (StudentTransfer transfer : transfers) {
            validateCurrentUserOrganization(
                    transfer.getStudent().getOrganization().getId());
        }

        return transfers.stream()
                .map(this::toTransferResponse)
                .toList();
    }

    // =========================================================
    // TRANSFER RESPONSE MAPPING
    // =========================================================

    private StudentTransferResponse toTransferResponse(
            StudentTransfer transfer) {

        StudentEnrollment source =
                transfer.getSourceEnrollment();

        StudentEnrollment target =
                transfer.getTargetEnrollment();

        return StudentTransferResponse.builder()
                .studentId(transfer.getStudent().getId())
                .studentCode(transfer.getStudent().getStudentCode())
                .admissionNo(transfer.getStudent().getAdmissionNo())
                .studentName(
                        source != null
                                ? buildStudentName(source)
                                : buildStudentNameFromTransfer(transfer))
                .oldEnrollmentId(
                        source != null ? source.getId() : null)
                .newEnrollmentId(
                        target != null ? target.getId() : null)
                .sourceAcademicSessionId(
                        transfer.getSourceAcademicSessionId())
                .sourceAcademicSessionName(
                        source != null
                                ? source.getAcademicSession().getName()
                                : null)
                .sourceClassRoomId(
                        transfer.getSourceClassRoomId())
                .sourceClassRoomName(
                        source != null
                                ? source.getClassRoom().getName()
                                : null)
                .sourceSectionId(
                        transfer.getSourceSectionId())
                .sourceSectionName(
                        source != null
                                ? source.getSection().getName()
                                : null)
                .targetAcademicSessionId(
                        transfer.getTargetAcademicSessionId())
                .targetAcademicSessionName(
                        target != null
                                ? target.getAcademicSession().getName()
                                : null)
                .targetClassRoomId(
                        transfer.getTargetClassRoomId())
                .targetClassRoomName(
                        target != null
                                ? target.getClassRoom().getName()
                                : null)
                .targetSectionId(
                        transfer.getTargetSectionId())
                .targetSectionName(
                        target != null
                                ? target.getSection().getName()
                                : null)
                .transferDate(transfer.getTransferDate())
                .reason(transfer.getReason())
                .remarks(transfer.getRemarks())
                .status("TRANSFERRED")
                .build();
    }

    // =========================================================
    // ORGANIZATION SECURITY
    // =========================================================

    private void validateCurrentUserOrganization(Long organizationId) {

        if (currentUserService.hasRole("ROLE_SUPER_ADMIN")) {
            return;
        }

        Long currentOrganizationId =
                currentUserService.getOrganizationId();

        if (currentOrganizationId == null
                || !currentOrganizationId.equals(organizationId)) {

            throw new IllegalArgumentException(
                    "You are not authorized to access this organization's data.");
        }
    }

    private void validateSameOrganization(Long... organizationIds) {

        if (organizationIds == null || organizationIds.length == 0) {
            throw new IllegalArgumentException(
                    "Organization information is required.");
        }

        Long expectedOrganizationId = organizationIds[0];

        if (expectedOrganizationId == null) {
            throw new IllegalArgumentException(
                    "Organization information is missing.");
        }

        for (Long id : organizationIds) {
            if (id == null || !expectedOrganizationId.equals(id)) {
                throw new IllegalArgumentException(
                        "All transfer resources must belong to the same organization.");
            }
        }
    }

    private void validateEnrollmentOrganization(
            StudentEnrollment enrollment,
            Long organizationId) {

        validateSameOrganization(
                organizationId,
                enrollment.getStudent().getOrganization().getId(),
                enrollment.getAcademicSession().getOrganization().getId(),
                enrollment.getClassRoom().getOrganization().getId(),
                enrollment.getSection().getOrganization().getId()
        );
    }

    private void validateSectionClassRoom(
            Section section,
            ClassRoom classRoom) {

        if (section.getClassRoom() == null
                || !section.getClassRoom().getId()
                .equals(classRoom.getId())) {

            throw new IllegalArgumentException(
                    "Section does not belong to the selected class room.");
        }
    }

    // =========================================================
    // ENTITY LOOKUPS
    // =========================================================

    private AcademicSession getAcademicSession(Long id) {

        return academicSessionRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Academic session not found: " + id));
    }

    private ClassRoom getClassRoom(Long id) {

        return classRoomRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Class room not found: " + id));
    }

    private Section getSection(Long id) {

        return sectionRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Section not found: " + id));
    }

    // =========================================================
    // STUDENT NAME
    // =========================================================

    private String buildStudentName(
            StudentEnrollment enrollment) {

        String firstName =
                enrollment.getStudent().getFirstName();

        String lastName =
                enrollment.getStudent().getLastName();

        return ((firstName == null ? "" : firstName)
                + " "
                + (lastName == null ? "" : lastName))
                .trim();
    }

    private String buildStudentNameFromTransfer(
            StudentTransfer transfer) {

        String firstName =
                transfer.getStudent().getFirstName();

        String lastName =
                transfer.getStudent().getLastName();

        return ((firstName == null ? "" : firstName)
                + " "
                + (lastName == null ? "" : lastName))
                .trim();
    }
}
