
package com.smartexam.timetable.service.impl;

import com.smartexam.academic.entity.AcademicSession;
import com.smartexam.academic.repository.AcademicSessionRepository;
import com.smartexam.common.enums.DayOfWeek;
import com.smartexam.common.exception.ResourceNotFoundException;
import com.smartexam.security.service.CurrentUserService;
import com.smartexam.teacherSubjectAssignment.entity.TeacherSubjectAssignment;
import com.smartexam.teacherSubjectAssignment.repository.TeacherSubjectAssignmentRepository;
import com.smartexam.timetable.dto.*;
import com.smartexam.timetable.entity.*;
import com.smartexam.timetable.repository.*;
import com.smartexam.timetable.service.TimetableConfigurationService;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TimetableConfigurationServiceImpl
        implements TimetableConfigurationService {

    @PersistenceContext
    private EntityManager entityManager;

    private final TimetableConfigurationRepository configurationRepository;
    private final TimetableBreakRepository breakRepository;
    private final TimetableSubjectRequirementRepository requirementRepository;

    private final AcademicSessionRepository academicSessionRepository;
    private final TeacherSubjectAssignmentRepository assignmentRepository;

    private final CurrentUserService currentUserService;

    // =========================================================
    // SAVE / UPDATE CONFIGURATION
    // =========================================================

    @Override
    @Transactional
    public TimetableConfigurationResponse save(
            TimetableConfigurationRequest request) {

        Long organizationId = currentUserService.getOrganizationId();

        validateConfiguration(request);

        // 1. Validate academic session and organization
        AcademicSession session = academicSessionRepository
                .findById(request.getAcademicSessionId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Academic Session",
                                request.getAcademicSessionId()
                        )
                );

        if (session.getOrganization() == null
                || !organizationId.equals(
                session.getOrganization().getId())) {

            throw new IllegalArgumentException(
                    "Academic session does not belong to your organization"
            );
        }

        // 2. Find existing configuration or create new one
        TimetableConfiguration configuration =
                configurationRepository
                        .findBySessionAndOrganizationId(
                                session.getId(),
                                organizationId
                        )
                        .orElseGet(TimetableConfiguration::new);

        configuration.setOrganization(session.getOrganization());
        configuration.setAcademicSession(session);
        configuration.setSchoolStartTime(request.getSchoolStartTime());
        configuration.setSchoolEndTime(request.getSchoolEndTime());

        configuration.setPeriodDurationMinutes(
                request.getPeriodDurationMinutes()
        );

        configuration.setMaxPeriodsPerDay(
                request.getMaxPeriodsPerDay()
        );

        configuration.setWorkingDays(
                request.getWorkingDays()
                        .stream()
                        .map(Enum::name)
                        .collect(Collectors.joining(","))
        );

        configuration.setActive(true);

        // 3. Save configuration first
        TimetableConfiguration saved =
                configurationRepository.save(configuration);

        // Ensure configuration ID and changes are persisted
        entityManager.flush();

        // 4. Validate all subject assignments BEFORE deleting old records
        List<TimetableSubjectRequirement> requirements =
                new ArrayList<>();

        Set<Long> assignmentIds = new HashSet<>();

        if (request.getSubjectRequirements() != null) {

            for (TimetableSubjectRequirementRequest item
                    : request.getSubjectRequirements()) {

                if (item == null
                        || item.getTeacherSubjectAssignmentId() == null
                        || item.getPeriodsPerWeek() == null
                        || item.getPeriodsPerWeek() <= 0) {

                    throw new IllegalArgumentException(
                            "Valid teacher assignment and periods per week are required"
                    );
                }

                Long assignmentId =
                        item.getTeacherSubjectAssignmentId();

                // Prevent duplicate assignment entries
                if (!assignmentIds.add(assignmentId)) {

                    throw new IllegalArgumentException(
                            "Duplicate teacher-subject assignment: "
                                    + assignmentId
                    );
                }

                // Organization-scoped assignment lookup
                TeacherSubjectAssignment assignment =
                        assignmentRepository
                                .findByIdAndOrganizationId(
                                        assignmentId,
                                        organizationId
                                )
                                .orElseThrow(() ->
                                        new ResourceNotFoundException(
                                                "Teacher Subject Assignment",
                                                assignmentId
                                        )
                                );

                if (!Boolean.TRUE.equals(assignment.getActive())) {

                    throw new IllegalArgumentException(
                            "Inactive teacher-subject assignment: "
                                    + assignmentId
                    );
                }

                if (assignment.getAcademicSession() == null
                        || !session.getId().equals(
                        assignment.getAcademicSession().getId())) {

                    throw new IllegalArgumentException(
                            "Assignment belongs to a different academic session: "
                                    + assignmentId
                    );
                }

                TimetableSubjectRequirement requirement =
                        TimetableSubjectRequirement.builder()
                                .timetableConfiguration(saved)
                                .teacherSubjectAssignment(assignment)
                                .periodsPerWeek(item.getPeriodsPerWeek())
                                .active(true)
                                .build();

                requirements.add(requirement);
            }
        }

        // 5. Delete existing breaks
        breakRepository.deleteAllByTimetableConfigurationId(
                saved.getId()
        );

        // IMPORTANT: Execute DELETE statements before INSERT statements
        entityManager.flush();

        // 6. Insert replacement breaks
        List<TimetableBreak> breaks = new ArrayList<>();

        if (request.getBreaks() != null) {

            for (TimetableBreakRequest item : request.getBreaks()) {

                TimetableBreak timetableBreak =
                        TimetableBreak.builder()
                                .timetableConfiguration(saved)
                                .breakName(item.getBreakName().trim())
                                .startTime(item.getStartTime())
                                .endTime(item.getEndTime())
                                .displayOrder(
                                        item.getDisplayOrder() == null
                                                ? 0
                                                : item.getDisplayOrder()
                                )
                                .active(true)
                                .build();

                breaks.add(timetableBreak);
            }
        }

        breakRepository.saveAll(breaks);

        entityManager.flush();

        // 7. Delete existing subject requirements
        requirementRepository.deleteAllByTimetableConfigurationId(
                saved.getId()
        );

        // IMPORTANT: Flush deletes before inserting replacement requirements
        entityManager.flush();

        // 8. Insert replacement subject requirements
        requirementRepository.saveAll(requirements);

        entityManager.flush();

        // 9. Return updated configuration
        return mapToResponse(saved);
    }

    // =========================================================
    // GET CONFIGURATION BY ACADEMIC SESSION
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public TimetableConfigurationResponse getByAcademicSession(
            Long academicSessionId) {

        Long organizationId = currentUserService.getOrganizationId();

        TimetableConfiguration configuration =
                configurationRepository
                        .findBySessionAndOrganizationId(
                                academicSessionId,
                                organizationId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Timetable configuration not found"
                                )
                        );

        return mapToResponse(configuration);
    }

    // =========================================================
    // GET CONFIGURATION BY ID
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public TimetableConfigurationResponse getById(Long id) {

        Long organizationId = currentUserService.getOrganizationId();

        TimetableConfiguration configuration =
                configurationRepository
                        .findByIdAndOrganizationId(
                                id,
                                organizationId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Timetable configuration not found"));

        return mapToResponse(configuration);
    }

    // =========================================================
    // CONFIGURATION VALIDATION
    // =========================================================

    private void validateConfiguration(
            TimetableConfigurationRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Configuration request cannot be empty");
        }

        if (request.getAcademicSessionId() == null) {
            throw new IllegalArgumentException(
                    "Academic session is required");
        }

        if (request.getSchoolStartTime() == null ||
                request.getSchoolEndTime() == null) {

            throw new IllegalArgumentException(
                    "School start and end times are required");
        }

        if (request.getSchoolEndTime()
                .compareTo(request.getSchoolStartTime()) <= 0) {

            throw new IllegalArgumentException(
                    "School closing time must be after school start time");
        }

        if (request.getPeriodDurationMinutes() == null ||
                request.getPeriodDurationMinutes() <= 0) {

            throw new IllegalArgumentException(
                    "Period duration must be greater than zero");
        }

        if (request.getMaxPeriodsPerDay() == null ||
                request.getMaxPeriodsPerDay() <= 0) {

            throw new IllegalArgumentException(
                    "Maximum periods per day must be greater than zero");
        }

        if (request.getWorkingDays() == null ||
                request.getWorkingDays().isEmpty()) {

            throw new IllegalArgumentException(
                    "At least one working day is required");
        }

        if (new HashSet<>(request.getWorkingDays()).size()
                != request.getWorkingDays().size()) {

            throw new IllegalArgumentException(
                    "Duplicate working days are not allowed");
        }

        validateBreaks(request);
        validateDailyCapacity(request);
    }

    // =========================================================
    // BREAK VALIDATION
    // =========================================================

    private void validateBreaks(
            TimetableConfigurationRequest request) {

        List<TimetableBreakRequest> breaks =
                request.getBreaks() == null
                        ? Collections.emptyList()
                        : request.getBreaks();

        // Validate null values before sorting
        for (TimetableBreakRequest item : breaks) {

            if (item == null ||
                    item.getBreakName() == null ||
                    item.getBreakName().isBlank() ||
                    item.getStartTime() == null ||
                    item.getEndTime() == null) {

                throw new IllegalArgumentException(
                        "Break name, start time and end time are required");
            }

            if (!item.getEndTime().isAfter(item.getStartTime())) {

                throw new IllegalArgumentException(
                        "Invalid break time: " + item.getBreakName());
            }

            if (item.getStartTime().isBefore(
                    request.getSchoolStartTime()) ||
                    item.getEndTime().isAfter(
                            request.getSchoolEndTime())) {

                throw new IllegalArgumentException(
                        "Break must be within school hours: "
                                + item.getBreakName());
            }
        }

        // Sort breaks by start time
        List<TimetableBreakRequest> sorted =
                breaks.stream()
                        .sorted(Comparator.comparing(
                                TimetableBreakRequest::getStartTime))
                        .toList();

        LocalTime previousEnd = null;

        for (TimetableBreakRequest item : sorted) {

            if (previousEnd != null &&
                    item.getStartTime().isBefore(previousEnd)) {

                throw new IllegalArgumentException(
                        "Break timings must not overlap");
            }

            previousEnd = item.getEndTime();
        }
    }

    // =========================================================
    // DAILY CAPACITY VALIDATION
    // =========================================================

    private void validateDailyCapacity(
            TimetableConfigurationRequest request) {

        long totalMinutes =
                Duration.between(
                                request.getSchoolStartTime(),
                                request.getSchoolEndTime())
                        .toMinutes();

        long breakMinutes = 0;

        if (request.getBreaks() != null) {

            breakMinutes = request.getBreaks()
                    .stream()
                    .mapToLong(item ->
                            Duration.between(
                                            item.getStartTime(),
                                            item.getEndTime())
                                    .toMinutes())
                    .sum();
        }

        long availableMinutes = totalMinutes - breakMinutes;

        long requiredMinutes =
                (long) request.getPeriodDurationMinutes()
                        * request.getMaxPeriodsPerDay();

        if (availableMinutes < requiredMinutes) {

            throw new IllegalArgumentException(
                    "School timings cannot accommodate the configured "
                            + "maximum periods and breaks");
        }
    }

    // =========================================================
    // RESPONSE MAPPING
    // =========================================================

    private TimetableConfigurationResponse mapToResponse(
            TimetableConfiguration configuration) {

        // Map breaks
        List<TimetableBreakResponse> breakResponses =
                breakRepository
                        .findAllByTimetableConfigurationIdOrderByDisplayOrderAsc(
                                configuration.getId())
                        .stream()
                        .map(item ->
                                TimetableBreakResponse.builder()
                                        .id(item.getId())
                                        .breakName(item.getBreakName())
                                        .startTime(item.getStartTime())
                                        .endTime(item.getEndTime())
                                        .displayOrder(item.getDisplayOrder())
                                        .build())
                        .toList();

        // Map subject requirements
        List<TimetableSubjectRequirementResponse> requirementResponses =
                requirementRepository
                        .findAllByConfigurationAndOrganization(
                                configuration.getId(),
                                configuration.getOrganization().getId())
                        .stream()
                        .map(this::mapRequirement)
                        .toList();

        // Map working days
        List<DayOfWeek> workingDays =
                Arrays.stream(configuration.getWorkingDays().split(","))
                        .map(String::trim)
                        .map(DayOfWeek::valueOf)
                        .toList();

        return TimetableConfigurationResponse.builder()
                .id(configuration.getId())
                .academicSessionId(
                        configuration.getAcademicSession().getId())
                .academicSessionName(
                        configuration.getAcademicSession().getName())
                .schoolStartTime(configuration.getSchoolStartTime())
                .schoolEndTime(configuration.getSchoolEndTime())
                .periodDurationMinutes(
                        configuration.getPeriodDurationMinutes())
                .maxPeriodsPerDay(configuration.getMaxPeriodsPerDay())
                .workingDays(workingDays)
                .active(configuration.getActive())
                .breaks(breakResponses)
                .subjectRequirements(requirementResponses)
                .build();
    }

    // =========================================================
    // SUBJECT REQUIREMENT RESPONSE MAPPING
    // =========================================================

    private TimetableSubjectRequirementResponse mapRequirement(
            TimetableSubjectRequirement requirement) {

        TeacherSubjectAssignment assignment =
                requirement.getTeacherSubjectAssignment();

        return TimetableSubjectRequirementResponse.builder()
                .id(requirement.getId())
                .teacherSubjectAssignmentId(assignment.getId())
                .teacherId(assignment.getTeacher().getId())
                .teacherName(
                        assignment.getTeacher().getFirstName() + " "
                                + assignment.getTeacher().getLastName())
                .subjectId(assignment.getSubject().getId())
                .subjectName(assignment.getSubject().getName())
                .classRoomId(assignment.getClassRoom().getId())
                .classRoomName(assignment.getClassRoom().getName())
                .sectionId(assignment.getSection().getId())
                .sectionName(assignment.getSection().getName())
                .periodsPerWeek(requirement.getPeriodsPerWeek())
                .build();
    }
}
