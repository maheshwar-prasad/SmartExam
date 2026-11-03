
package com.smartexam.timetable.service.impl;

import com.smartexam.common.enums.DayOfWeek;
import com.smartexam.common.exception.ResourceNotFoundException;
import com.smartexam.security.service.CurrentUserService;
import com.smartexam.teacherSubjectAssignment.entity.TeacherSubjectAssignment;
import com.smartexam.teacherSubjectAssignment.repository.TeacherSubjectAssignmentRepository;
import com.smartexam.timetable.dto.*;
import com.smartexam.timetable.entity.*;
import com.smartexam.timetable.repository.*;
import com.smartexam.timetable.service.TimetableGeneratorService;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TimetableGeneratorServiceImpl
        implements TimetableGeneratorService {

    private final CurrentUserService currentUserService;

    private final TimetableConfigurationRepository configurationRepository;

    private final TimetableBreakRepository breakRepository;

    private final TimetableSubjectRequirementRepository requirementRepository;

    private final TimetableRepository timetableRepository;

    private final TeacherSubjectAssignmentRepository assignmentRepository;


    // =====================================================
    // GENERATE TIMETABLE PREVIEW
    // =====================================================

    @Override
    public TimetableGenerationResponse generatePreview(
            TimetableGenerationRequest request) {

        Long organizationId = currentUserService.getOrganizationId();

        TimetableConfiguration configuration =
                configurationRepository.findBySessionAndOrganizationId(
                        request.getAcademicSessionId(),
                        organizationId
                ).orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Timetable configuration",
                                request.getAcademicSessionId()
                        )
                );

        if (!Boolean.TRUE.equals(configuration.getActive())) {
            throw new IllegalArgumentException(
                    "Timetable configuration is inactive."
            );
        }

        List<TimetableBreak> breaks =
                breakRepository
                        .findAllByTimetableConfigurationIdOrderByDisplayOrderAsc(
                                configuration.getId()
                        );

        List<TimetableSubjectRequirement> requirements =
                requirementRepository.findAllByConfigurationAndOrganization(
                        configuration.getId(),
                        organizationId
                );

        if (requirements.isEmpty()) {
            throw new IllegalArgumentException(
                    "Please configure subject periods per week before generating."
            );
        }

        List<DayOfWeek> workingDays =
                Arrays.stream(configuration.getWorkingDays().split(","))
                        .map(String::trim)
                        .filter(value -> !value.isBlank())
                        .map(DayOfWeek::valueOf)
                        .toList();

        if (workingDays.isEmpty()) {
            throw new IllegalArgumentException(
                    "No working days are configured."
            );
        }

        List<PeriodSlot> availableSlots =
                buildPeriodSlots(configuration, breaks, workingDays);

        if (availableSlots.isEmpty()) {
            throw new IllegalArgumentException(
                    "No available teaching periods found in this configuration."
            );
        }

        // -------------------------------------------------
        // LOAD EXISTING TIMETABLES FOR CURRENT SESSION
        // -------------------------------------------------

        List<Timetable> existingTimetables =
                timetableRepository.findAllActiveByOrganizationId(
                                organizationId
                        ).stream()
                        .filter(t -> Objects.equals(
                                t.getTeacherSubjectAssignment()
                                        .getAcademicSession().getId(),
                                configuration.getAcademicSession().getId()
                        ))
                        .toList();

        Map<String, List<TimeRange>> teacherBusy = new HashMap<>();
        Map<String, List<TimeRange>> classBusy = new HashMap<>();

        for (Timetable timetable : existingTimetables) {

            TeacherSubjectAssignment assignment =
                    timetable.getTeacherSubjectAssignment();

            String teacherKey = teacherKey(
                    assignment.getTeacher().getId(),
                    timetable.getDayOfWeek()
            );

            String classKey = classKey(
                    assignment.getClassRoom().getId(),
                    assignment.getSection().getId(),
                    timetable.getDayOfWeek()
            );

            TimeRange range = new TimeRange(
                    timetable.getStartTime(),
                    timetable.getEndTime()
            );

            teacherBusy.computeIfAbsent(
                    teacherKey,
                    key -> new ArrayList<>()
            ).add(range);

            classBusy.computeIfAbsent(
                    classKey,
                    key -> new ArrayList<>()
            ).add(range);
        }

        // -------------------------------------------------
        // SORT SUBJECT REQUIREMENTS
        // -------------------------------------------------

        List<TimetableSubjectRequirement> sortedRequirements =
                requirements.stream()
                        .sorted(
                                Comparator.comparing(
                                        TimetableSubjectRequirement::getPeriodsPerWeek,
                                        Comparator.reverseOrder()
                                )
                        )
                        .toList();

        List<GeneratedTimetableSlot> generatedSlots =
                new ArrayList<>();

        List<UnscheduledRequirement> unscheduled =
                new ArrayList<>();

        int totalRequired = 0;
        int totalExistingPeriods = 0;

        // -------------------------------------------------
        // GENERATE PERIODS
        // -------------------------------------------------

        for (TimetableSubjectRequirement requirement : sortedRequirements) {

            TeacherSubjectAssignment assignment =
                    requirement.getTeacherSubjectAssignment();

            if (!Boolean.TRUE.equals(assignment.getActive())) {
                throw new IllegalArgumentException(
                        "Inactive teacher-subject assignment found: "
                                + assignment.getId()
                );
            }

            // Verify assignment belongs to configured session.
            if (!Objects.equals(
                    assignment.getAcademicSession().getId(),
                    configuration.getAcademicSession().getId()
            )) {
                throw new IllegalArgumentException(
                        "Teacher-subject assignment belongs to another academic session: "
                                + assignment.getId()
                );
            }

            int requiredPeriods = requirement.getPeriodsPerWeek();

            totalRequired += requiredPeriods;

            // Count existing periods for this assignment.
            int existingPeriods = (int) existingTimetables.stream()
                    .filter(t -> Objects.equals(
                            t.getTeacherSubjectAssignment().getId(),
                            assignment.getId()
                    ))
                    .count();

            // Never count more than the weekly requirement.
            int countedExistingPeriods = Math.min(
                    existingPeriods,
                    requiredPeriods
            );

            totalExistingPeriods += countedExistingPeriods;

            // Generate only missing periods.
            int remainingPeriods = Math.max(
                    0,
                    requiredPeriods - existingPeriods
            );

            int scheduled = 0;

            Map<DayOfWeek, Integer> dailyCount = new HashMap<>();

            while (scheduled < remainingPeriods) {

                PeriodSlot selectedSlot = null;

                List<PeriodSlot> candidates =
                        new ArrayList<>(availableSlots);

                candidates.sort(
                        Comparator
                                .comparingInt((PeriodSlot slot) ->
                                        dailyCount.getOrDefault(
                                                slot.day(), 0
                                        )
                                )
                                .thenComparingInt(PeriodSlot::dayIndex)
                                .thenComparing(PeriodSlot::start)
                );

                // Find an available period.
                for (PeriodSlot slot : candidates) {

                    String teacherKey = teacherKey(
                            assignment.getTeacher().getId(),
                            slot.day()
                    );

                    String classKey = classKey(
                            assignment.getClassRoom().getId(),
                            assignment.getSection().getId(),
                            slot.day()
                    );

                    if (hasConflict(
                            teacherBusy.get(teacherKey),
                            slot.start(),
                            slot.end()
                    )) {
                        continue;
                    }

                    if (hasConflict(
                            classBusy.get(classKey),
                            slot.start(),
                            slot.end()
                    )) {
                        continue;
                    }

                    selectedSlot = slot;
                    break;
                }

                if (selectedSlot == null) {
                    break;
                }

                String teacherKey = teacherKey(
                        assignment.getTeacher().getId(),
                        selectedSlot.day()
                );

                String classKey = classKey(
                        assignment.getClassRoom().getId(),
                        assignment.getSection().getId(),
                        selectedSlot.day()
                );

                TimeRange allocatedRange = new TimeRange(
                        selectedSlot.start(),
                        selectedSlot.end()
                );

                // Reserve teacher time.
                teacherBusy.computeIfAbsent(
                        teacherKey,
                        key -> new ArrayList<>()
                ).add(allocatedRange);

                // Reserve class and section time.
                classBusy.computeIfAbsent(
                        classKey,
                        key -> new ArrayList<>()
                ).add(allocatedRange);

                generatedSlots.add(
                        mapSlot(assignment, selectedSlot)
                );

                dailyCount.merge(
                        selectedSlot.day(),
                        1,
                        Integer::sum
                );

                scheduled++;
            }

            // Existing + newly generated periods.
            int totalAssignmentScheduled =
                    countedExistingPeriods + scheduled;

            // Record unscheduled periods.
            if (totalAssignmentScheduled < requiredPeriods) {

                unscheduled.add(
                        UnscheduledRequirement.builder()
                                .teacherSubjectAssignmentId(
                                        assignment.getId()
                                )
                                .teacherName(getTeacherName(assignment))
                                .subjectName(
                                        assignment.getSubject().getName()
                                )
                                .classRoomName(
                                        assignment.getClassRoom().getName()
                                )
                                .sectionName(
                                        assignment.getSection().getName()
                                )
                                .requiredPeriods(requiredPeriods)
                                .scheduledPeriods(totalAssignmentScheduled)
                                .unscheduledPeriods(
                                        requiredPeriods - totalAssignmentScheduled
                                )
                                .reason(
                                        "No conflict-free period available. "
                                                + "Review teacher/class availability or "
                                                + "increase timetable capacity."
                                )
                                .build()
                );
            }
        }

        // -------------------------------------------------
        // SORT GENERATED SLOTS
        // -------------------------------------------------

        // Include existing timetable entries in the preview.
        List<GeneratedTimetableSlot> allSlots =
                existingTimetables.stream()
                        .map(this::mapExistingSlot)
                        .collect(Collectors.toCollection(ArrayList::new));

        // Add newly generated periods.
        allSlots.addAll(generatedSlots);
        System.out.println("========== TIMETABLE DEBUG ==========");
        System.out.println("Existing timetables: " + existingTimetables.size());
        System.out.println("Generated slots: " + generatedSlots.size());
        System.out.println("Combined slots: " + allSlots.size());
        System.out.println("=====================================");


        // Sort complete timetable by working day and time.
        allSlots.sort(
                Comparator
                        .comparingInt((GeneratedTimetableSlot slot) ->
                                workingDays.indexOf(slot.getDayOfWeek()))
                        .thenComparing(GeneratedTimetableSlot::getStartTime)
        );

        int scheduledTotal =
                totalExistingPeriods + generatedSlots.size();

        int unscheduledTotal = Math.max(
                0,
                totalRequired - scheduledTotal
        );

        // -------------------------------------------------
        // WARNINGS
        // -------------------------------------------------

        List<String> warnings = new ArrayList<>();

        if (!existingTimetables.isEmpty()) {
            warnings.add(
                    "Existing active timetable entries were preserved "
                            + "and counted toward weekly requirements."
            );
        }

        if (!unscheduled.isEmpty()) {
            warnings.add(
                    "Some subject periods could not be scheduled. "
                            + "Review the unscheduled requirements."
            );
        }

        // -------------------------------------------------
        // RESPONSE
        // -------------------------------------------------

        return TimetableGenerationResponse.builder()
                .academicSessionId(
                        configuration.getAcademicSession().getId()
                )
                .status("PREVIEW")
                .totalRequiredPeriods(totalRequired)
                .scheduledPeriods(scheduledTotal)
                .unscheduledPeriods(unscheduledTotal)
                .slots(allSlots)
                .unscheduledRequirements(unscheduled)
                .warnings(warnings)
                .build();
    }


    // =====================================================
    // PUBLISH GENERATED TIMETABLE
    // =====================================================

    @Override
    @Transactional(rollbackFor = Exception.class)
    public TimetableGenerationResponse publishTimetable(
            TimetableGenerationRequest request) {

        Long organizationId = currentUserService.getOrganizationId();

        // Generate a fresh preview inside the transaction.
        TimetableGenerationResponse preview =
                generatePreview(request);

        if (preview.getUnscheduledPeriods() > 0) {
            throw new IllegalArgumentException(
                    "Cannot publish timetable. Some required periods are unscheduled."
            );
        }

        List<Timetable> newTimetables = new ArrayList<>();

        for (GeneratedTimetableSlot slot : preview.getSlots()) {

            // Existing records are already saved. Never insert them again.
            if (!"GENERATED".equals(slot.getSource())) {
                continue;
            }

            TeacherSubjectAssignment assignment =
                    assignmentRepository.findByIdAndOrganizationId(
                            slot.getTeacherSubjectAssignmentId(),
                            organizationId
                    ).orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Teacher subject assignment",
                                    slot.getTeacherSubjectAssignmentId()
                            )
                    );

            Timetable timetable = Timetable.builder()
                    .teacherSubjectAssignment(assignment)
                    .dayOfWeek(slot.getDayOfWeek())
                    .startTime(slot.getStartTime())
                    .endTime(slot.getEndTime())
                    .roomNumber(slot.getRoomNumber())
                    .active(true)
                    .build();

            newTimetables.add(timetable);
        }

        if (!newTimetables.isEmpty()) {

            timetableRepository.saveAll(newTimetables);

            timetableRepository.flush();
        }

        preview.setStatus("PUBLISHED");

        preview.getWarnings().add(
                newTimetables.size()
                        + " new timetable periods published successfully."
        );

        return preview;
    }


    // =====================================================
    // BUILD AVAILABLE PERIOD SLOTS
    // =====================================================

    private List<PeriodSlot> buildPeriodSlots(
            TimetableConfiguration configuration,
            List<TimetableBreak> breaks,
            List<DayOfWeek> workingDays) {

        List<PeriodSlot> slots = new ArrayList<>();

        LocalTime schoolStart = configuration.getSchoolStartTime();
        LocalTime schoolEnd = configuration.getSchoolEndTime();

        int duration = configuration.getPeriodDurationMinutes();

        List<TimeRange> breakRanges = breaks.stream()
                .map(b -> new TimeRange(
                        b.getStartTime(),
                        b.getEndTime()
                ))
                .sorted(Comparator.comparing(TimeRange::start))
                .toList();

        for (int dayIndex = 0;
             dayIndex < workingDays.size();
             dayIndex++) {

            DayOfWeek day = workingDays.get(dayIndex);

            LocalTime cursor = schoolStart;

            int periodNumber = 0;

            while (!cursor.plusMinutes(duration).isAfter(schoolEnd)
                    && periodNumber < configuration.getMaxPeriodsPerDay()) {

                LocalTime periodEnd = cursor.plusMinutes(duration);

                final LocalTime periodStart = cursor;

                Optional<TimeRange> overlappingBreak =
                        breakRanges.stream()
                                .filter(b -> overlaps(
                                        periodStart,
                                        periodEnd,
                                        b.start(),
                                        b.end()
                                ))
                                .findFirst();

                if (overlappingBreak.isPresent()) {
                    cursor = overlappingBreak.get().end();
                    continue;
                }

                slots.add(new PeriodSlot(
                        day,
                        dayIndex,
                        cursor,
                        periodEnd
                ));

                periodNumber++;

                cursor = periodEnd;
            }
        }

        return slots;
    }


    // =====================================================
    // MAP GENERATED SLOT
    // =====================================================

    private GeneratedTimetableSlot mapSlot(
            TeacherSubjectAssignment assignment,
            PeriodSlot slot) {

        return GeneratedTimetableSlot.builder()
                .teacherSubjectAssignmentId(assignment.getId())
                .teacherId(assignment.getTeacher().getId())
                .teacherName(getTeacherName(assignment))
                .subjectId(assignment.getSubject().getId())
                .subjectName(assignment.getSubject().getName())
                .classRoomId(assignment.getClassRoom().getId())
                .classRoomName(assignment.getClassRoom().getName())
                .sectionId(assignment.getSection().getId())
                .sectionName(assignment.getSection().getName())
                .dayOfWeek(slot.day())
                .startTime(slot.start())
                .endTime(slot.end())
                .roomNumber(null)
                .source("GENERATED")
                .build();
    }


    // =====================================================
    // GET TEACHER NAME
    // =====================================================

    private String getTeacherName(
            TeacherSubjectAssignment assignment) {

        String first = assignment.getTeacher().getFirstName();
        String last = assignment.getTeacher().getLastName();

        if (first == null || first.isBlank()) {
            return last;
        }

        if (last == null || last.isBlank()) {
            return first;
        }

        return first + " " + last;
    }


    // =====================================================
    // CONFLICT CHECK
    // =====================================================

    private boolean hasConflict(
            List<TimeRange> ranges,
            LocalTime start,
            LocalTime end) {

        if (ranges == null) {
            return false;
        }

        return ranges.stream().anyMatch(
                range -> overlaps(
                        start,
                        end,
                        range.start(),
                        range.end()
                )
        );
    }


    private boolean overlaps(
            LocalTime start1,
            LocalTime end1,
            LocalTime start2,
            LocalTime end2) {

        return start1.isBefore(end2)
                && end1.isAfter(start2);
    }


    // =====================================================
    // TEACHER KEY
    // =====================================================

    private String teacherKey(
            Long teacherId,
            DayOfWeek day) {

        return teacherId + "_" + day.name();
    }


    // =====================================================
    // CLASS AND SECTION KEY
    // =====================================================

    private String classKey(
            Long classRoomId,
            Long sectionId,
            DayOfWeek day) {

        return classRoomId + "_"
                + sectionId + "_"
                + day.name();
    }


    // =====================================================
    // INTERNAL RECORDS
    // =====================================================

    private record PeriodSlot(
            DayOfWeek day,
            int dayIndex,
            LocalTime start,
            LocalTime end
    ) {}

    private record TimeRange(
            LocalTime start,
            LocalTime end
    ) {}

    private GeneratedTimetableSlot mapExistingSlot(Timetable timetable) {

        TeacherSubjectAssignment assignment =
                timetable.getTeacherSubjectAssignment();

        return GeneratedTimetableSlot.builder()
                .teacherSubjectAssignmentId(assignment.getId())

                .teacherId(assignment.getTeacher().getId())
                .teacherName(getTeacherName(assignment))

                .subjectId(assignment.getSubject().getId())
                .subjectName(assignment.getSubject().getName())

                .classRoomId(assignment.getClassRoom().getId())
                .classRoomName(assignment.getClassRoom().getName())

                .sectionId(assignment.getSection().getId())
                .sectionName(assignment.getSection().getName())

                .dayOfWeek(timetable.getDayOfWeek())
                .startTime(timetable.getStartTime())
                .endTime(timetable.getEndTime())

                .roomNumber(timetable.getRoomNumber())
                .source("EXISTING")
                .build();
    }

}
