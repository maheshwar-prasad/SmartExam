
package com.smartexam.studentpromotion.service.impl;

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
import com.smartexam.studentpromotion.dto.EligibleStudentResponse;
import com.smartexam.studentpromotion.dto.StudentPromotionRequest;
import com.smartexam.studentpromotion.dto.StudentPromotionResponse;
import com.smartexam.studentpromotion.service.StudentPromotionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StudentPromotionServiceImpl
        implements StudentPromotionService {

    private final StudentEnrollmentRepository studentEnrollmentRepository;
    private final AcademicSessionRepository academicSessionRepository;
    private final ClassRoomRepository classRoomRepository;
    private final SectionRepository sectionRepository;
    private final CurrentUserService currentUserService;

    // =========================================================
    // GET ELIGIBLE STUDENTS
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<EligibleStudentResponse> getEligibleStudents(
            Long academicSessionId,
            Long classRoomId,
            Long sectionId) {

        boolean isSuperAdmin =
                currentUserService.hasRole("ROLE_SUPER_ADMIN");

        Long organizationId =
                currentUserService.getOrganizationId();

        AcademicSession session =
                academicSessionRepository.findById(academicSessionId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Academic session not found: "
                                                + academicSessionId));

        ClassRoom classRoom =
                classRoomRepository.findById(classRoomId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Class room not found: "
                                                + classRoomId));

        Section section = null;

        if (sectionId != null) {
            section = sectionRepository.findById(sectionId)
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "Section not found: " + sectionId));
        }

        validateOrganizationAccess(
                session,
                classRoom,
                section,
                isSuperAdmin,
                organizationId
        );

        List<StudentEnrollment> enrollments =
                studentEnrollmentRepository.findEligibleForPromotion(
                        academicSessionId,
                        classRoomId,
                        sectionId,
                        organizationId,
                        isSuperAdmin
                );

        return enrollments.stream()
                .map(this::toResponse)
                .toList();
    }

    // =========================================================
    // PROMOTE STUDENTS
    // =========================================================

    @Override
    @Transactional
    public StudentPromotionResponse promoteStudents(
            StudentPromotionRequest request) {

        boolean isSuperAdmin =
                currentUserService.hasRole("ROLE_SUPER_ADMIN");

        Long organizationId =
                currentUserService.getOrganizationId();

        // Validate target resources

        AcademicSession targetAcademicSession =
                academicSessionRepository.findById(
                        request.getTargetAcademicSessionId()
                ).orElseThrow(() ->
                        new IllegalArgumentException(
                                "Target academic session not found"));

        ClassRoom targetClassRoom =
                classRoomRepository.findById(
                        request.getTargetClassRoomId()
                ).orElseThrow(() ->
                        new IllegalArgumentException(
                                "Target class room not found"));

        Section targetSection =
                sectionRepository.findById(
                        request.getTargetSectionId()
                ).orElseThrow(() ->
                        new IllegalArgumentException(
                                "Target section not found"));

        // Validate target section belongs to target classroom

        if (targetSection.getClassRoom() == null
                || !targetSection.getClassRoom().getId()
                .equals(targetClassRoom.getId())) {

            throw new IllegalArgumentException(
                    "Target section does not belong to target class room"
            );
        }

        // Validate target organization

        validateOrganizationAccess(
                targetAcademicSession,
                targetClassRoom,
                targetSection,
                isSuperAdmin,
                organizationId
        );

        List<StudentPromotionResponse.PromotionResult> results =
                new ArrayList<>();

        for (Long studentId : request.getStudentIds()) {

            // Find source enrollment

            StudentEnrollment oldEnrollment =
                    studentEnrollmentRepository
                            .findByStudentIdAndAcademicSessionId(
                                    studentId,
                                    request.getSourceAcademicSessionId()
                            )
                            .orElseThrow(() ->
                                    new IllegalArgumentException(
                                            "Source enrollment not found for student: "
                                                    + studentId
                                    ));

            // Validate source enrollment organization

            validateSourceEnrollmentAccess(
                    oldEnrollment,
                    isSuperAdmin,
                    organizationId
            );

            // Validate source class

            if (!oldEnrollment.getClassRoom().getId()
                    .equals(request.getSourceClassRoomId())) {

                throw new IllegalArgumentException(
                        "Student does not belong to the selected source class: "
                                + studentId
                );
            }

            // Validate source section

            if (request.getSourceSectionId() != null
                    && !oldEnrollment.getSection().getId()
                    .equals(request.getSourceSectionId())) {

                throw new IllegalArgumentException(
                        "Student does not belong to the selected source section: "
                                + studentId
                );
            }

            // Validate active enrollment

            if (!Boolean.TRUE.equals(oldEnrollment.getActive())) {

                throw new IllegalArgumentException(
                        "Student enrollment is inactive: " + studentId
                );
            }

            // Validate enrollment status

            if (oldEnrollment.getEnrollmentStatus() != EnrollmentStatus.ACTIVE
                    && oldEnrollment.getEnrollmentStatus()
                    != EnrollmentStatus.PASSED) {

                throw new IllegalArgumentException(
                        "Student is not eligible for promotion. Student: "
                                + studentId
                                + ", Status: "
                                + oldEnrollment.getEnrollmentStatus()
                );
            }

            // Prevent duplicate target enrollment

            boolean targetExists =
                    studentEnrollmentRepository
                            .existsByStudentIdAndAcademicSessionId(
                                    studentId,
                                    request.getTargetAcademicSessionId()
                            );

            if (targetExists) {

                throw new IllegalArgumentException(
                        "Student already has an enrollment in target "
                                + "academic session: " + studentId
                );
            }

            // Mark old enrollment as PROMOTED

            oldEnrollment.setEnrollmentStatus(
                    EnrollmentStatus.PROMOTED
            );

            studentEnrollmentRepository.save(oldEnrollment);

            // Create new enrollment

            StudentEnrollment newEnrollment =
                    StudentEnrollment.builder()
                            .student(oldEnrollment.getStudent())
                            .academicSession(targetAcademicSession)
                            .classRoom(targetClassRoom)
                            .section(targetSection)
                            .rollNo(oldEnrollment.getRollNo())
                            .admissionDate(oldEnrollment.getAdmissionDate())
                            .enrollmentStatus(EnrollmentStatus.ACTIVE)
                            .active(true)
                            .build();

            newEnrollment =
                    studentEnrollmentRepository.save(newEnrollment);

            // Add successful result

            results.add(
                    StudentPromotionResponse.PromotionResult.builder()
                            .studentId(studentId)
                            .studentName(buildStudentName(oldEnrollment))
                            .oldEnrollmentId(oldEnrollment.getId())
                            .newEnrollmentId(newEnrollment.getId())
                            .promoted(true)
                            .message("Student promoted successfully")
                            .build()
            );
        }

        return StudentPromotionResponse.builder()
                .totalStudents(request.getStudentIds().size())
                .promotedStudents(results.size())
                .failedStudents(0)
                .results(results)
                .build();
    }

    // =========================================================
    // SOURCE ENROLLMENT ORGANIZATION VALIDATION
    // =========================================================

    private void validateSourceEnrollmentAccess(
            StudentEnrollment enrollment,
            boolean isSuperAdmin,
            Long organizationId) {

        Long enrollmentOrganizationId =
                enrollment.getAcademicSession()
                        .getOrganization()
                        .getId();

        Long studentOrganizationId =
                enrollment.getStudent()
                        .getOrganization()
                        .getId();

        Long classOrganizationId =
                enrollment.getClassRoom()
                        .getOrganization()
                        .getId();

        Long sectionOrganizationId =
                enrollment.getSection()
                        .getOrganization()
                        .getId();

        if (!enrollmentOrganizationId.equals(studentOrganizationId)
                || !enrollmentOrganizationId.equals(classOrganizationId)
                || !enrollmentOrganizationId.equals(sectionOrganizationId)) {

            throw new IllegalArgumentException(
                    "Student enrollment resources belong to different organizations"
            );
        }

        validateCurrentUserOrganization(
                enrollmentOrganizationId,
                isSuperAdmin,
                organizationId
        );
    }

    // =========================================================
    // TARGET / ELIGIBLE RESOURCE ORGANIZATION VALIDATION
    // =========================================================

    private void validateOrganizationAccess(
            AcademicSession session,
            ClassRoom classRoom,
            Section section,
            boolean isSuperAdmin,
            Long organizationId) {

        Long resourceOrganizationId =
                session.getOrganization().getId();

        if (!resourceOrganizationId.equals(
                classRoom.getOrganization().getId())) {

            throw new IllegalArgumentException(
                    "Academic session and class room must belong to the same organization"
            );
        }

        if (section != null) {

            if (!resourceOrganizationId.equals(
                    section.getOrganization().getId())) {

                throw new IllegalArgumentException(
                        "Academic session and section must belong to the same organization"
                );
            }

            if (section.getClassRoom() == null
                    || !section.getClassRoom().getId()
                    .equals(classRoom.getId())) {

                throw new IllegalArgumentException(
                        "Section does not belong to the selected class room"
                );
            }
        }

        validateCurrentUserOrganization(
                resourceOrganizationId,
                isSuperAdmin,
                organizationId
        );
    }

    // =========================================================
    // CURRENT USER ORGANIZATION VALIDATION
    // =========================================================

    private void validateCurrentUserOrganization(
            Long resourceOrganizationId,
            boolean isSuperAdmin,
            Long organizationId) {

        // Super Admin can access every organization

        if (isSuperAdmin) {
            return;
        }

        // Regular Admin can access only its organization

        if (organizationId == null
                || !organizationId.equals(resourceOrganizationId)) {

            throw new IllegalArgumentException(
                    "You are not authorized to access this organization"
            );
        }
    }

    // =========================================================
    // RESPONSE MAPPER
    // =========================================================

    private EligibleStudentResponse toResponse(
            StudentEnrollment enrollment) {

        return EligibleStudentResponse.builder()
                .studentId(enrollment.getStudent().getId())
                .enrollmentId(enrollment.getId())
                .studentCode(enrollment.getStudent().getStudentCode())
                .admissionNo(enrollment.getStudent().getAdmissionNo())
                .studentName(buildStudentName(enrollment))
                .rollNo(enrollment.getRollNo())
                .academicSessionId(
                        enrollment.getAcademicSession().getId()
                )
                .academicSessionName(
                        enrollment.getAcademicSession().getName()
                )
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
}
