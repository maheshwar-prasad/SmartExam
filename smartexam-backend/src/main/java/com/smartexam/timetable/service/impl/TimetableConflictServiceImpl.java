package com.smartexam.timetable.service.impl;

import com.smartexam.security.service.CurrentUserService;
import com.smartexam.timetable.dto.TimetableConflictResponse;
import com.smartexam.timetable.dto.TimetableConflictSummaryResponse;
import com.smartexam.timetable.entity.Timetable;
import com.smartexam.timetable.repository.TimetableRepository;
import com.smartexam.timetable.service.TimetableConflictService;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TimetableConflictServiceImpl
        implements TimetableConflictService {

    private final TimetableRepository timetableRepository;
    private final CurrentUserService currentUserService;

    private static final String TEACHER_CONFLICT = "TEACHER";
    private static final String CLASS_CONFLICT = "CLASS_SECTION";
    private static final String ROOM_CONFLICT = "ROOM";

    @Override
    public List<TimetableConflictResponse> getConflicts(
            Long academicSessionId) {

        Long organizationId =
                currentUserService.getOrganizationId();

        List<Timetable> timetables =
                timetableRepository.findAllActiveByOrganizationId(
                        organizationId
                );

        if (academicSessionId != null) {
            timetables = timetables.stream()
                    .filter(t -> t.getTeacherSubjectAssignment()
                            .getAcademicSession()
                            .getId()
                            .equals(academicSessionId))
                    .toList();
        }

        List<TimetableConflictResponse> conflicts =
                new ArrayList<>();

        // Compare every timetable entry with subsequent entries.
        for (int i = 0; i < timetables.size(); i++) {

            Timetable first = timetables.get(i);

            for (int j = i + 1; j < timetables.size(); j++) {

                Timetable second = timetables.get(j);

                detectConflicts(first, second, conflicts);
            }
        }

        return conflicts.stream()
                .sorted(
                        Comparator
                                .comparing(
                                        TimetableConflictResponse::getDayOfWeek
                                )
                                .thenComparing(
                                        TimetableConflictResponse::getConflictStartTime
                                )
                )
                .toList();
    }

    private void detectConflicts(
            Timetable first,
            Timetable second,
            List<TimetableConflictResponse> conflicts) {

        // Entries on different days cannot conflict.
        if (first.getDayOfWeek() != second.getDayOfWeek()) {
            return;
        }

        // Overlap:
        // first.start < second.end AND first.end > second.start
        LocalTime overlapStart =
                first.getStartTime().isAfter(second.getStartTime())
                        ? first.getStartTime()
                        : second.getStartTime();

        LocalTime overlapEnd =
                first.getEndTime().isBefore(second.getEndTime())
                        ? first.getEndTime()
                        : second.getEndTime();

        if (!overlapStart.isBefore(overlapEnd)) {
            return;
        }

        var firstAssignment =
                first.getTeacherSubjectAssignment();

        var secondAssignment =
                second.getTeacherSubjectAssignment();

        // Different academic sessions must not conflict.
        if (!firstAssignment.getAcademicSession().getId()
                .equals(secondAssignment.getAcademicSession().getId())) {
            return;
        }

        // 1. Teacher conflict
        if (firstAssignment.getTeacher().getId()
                .equals(secondAssignment.getTeacher().getId())) {

            conflicts.add(buildConflict(
                    TEACHER_CONFLICT,
                    "Teacher is assigned to two classes at overlapping times.",
                    first,
                    second,
                    overlapStart,
                    overlapEnd
            ));
        }

        // 2. Class + Section conflict
        if (firstAssignment.getClassRoom().getId()
                .equals(secondAssignment.getClassRoom().getId())
                &&
                firstAssignment.getSection().getId()
                        .equals(secondAssignment.getSection().getId())) {

            conflicts.add(buildConflict(
                    CLASS_CONFLICT,
                    "The same class and section have two subjects at overlapping times.",
                    first,
                    second,
                    overlapStart,
                    overlapEnd
            ));
        }

        // 3. Physical room conflict
        String firstRoom = normalizeRoom(first.getRoomNumber());
        String secondRoom = normalizeRoom(second.getRoomNumber());

        if (firstRoom != null && firstRoom.equals(secondRoom)) {

            conflicts.add(buildConflict(
                    ROOM_CONFLICT,
                    "The same room is allocated to two classes at overlapping times.",
                    first,
                    second,
                    overlapStart,
                    overlapEnd
            ));
        }
    }

    private TimetableConflictResponse buildConflict(
            String conflictType,
            String description,
            Timetable first,
            Timetable second,
            LocalTime overlapStart,
            LocalTime overlapEnd) {

        var firstAssignment =
                first.getTeacherSubjectAssignment();

        var secondAssignment =
                second.getTeacherSubjectAssignment();

        return TimetableConflictResponse.builder()

                .conflictType(conflictType)
                .description(description)

                .dayOfWeek(first.getDayOfWeek().name())

                .conflictStartTime(overlapStart)
                .conflictEndTime(overlapEnd)

                .firstTimetableId(first.getId())
                .firstAssignmentId(firstAssignment.getId())
                .firstTeacherName(getTeacherName(first))
                .firstSubjectName(firstAssignment.getSubject().getName())
                .firstClassName(firstAssignment.getClassRoom().getName())
                .firstSectionName(firstAssignment.getSection().getName())
                .firstRoomNumber(first.getRoomNumber())

                .secondTimetableId(second.getId())
                .secondAssignmentId(secondAssignment.getId())
                .secondTeacherName(getTeacherName(second))
                .secondSubjectName(secondAssignment.getSubject().getName())
                .secondClassName(secondAssignment.getClassRoom().getName())
                .secondSectionName(secondAssignment.getSection().getName())
                .secondRoomNumber(second.getRoomNumber())

                .build();
    }

    private String getTeacherName(Timetable timetable) {

        var teacher = timetable
                .getTeacherSubjectAssignment()
                .getTeacher();

        String firstName = teacher.getFirstName();
        String lastName = teacher.getLastName();

        if (firstName == null || firstName.isBlank()) {
            return lastName;
        }

        if (lastName == null || lastName.isBlank()) {
            return firstName;
        }

        return firstName + " " + lastName;
    }

    private String normalizeRoom(String roomNumber) {

        if (roomNumber == null || roomNumber.isBlank()) {
            return null;
        }

        return roomNumber.trim().toLowerCase(Locale.ROOT);
    }

    @Override
    public TimetableConflictSummaryResponse getConflictSummary(
            Long academicSessionId) {

        List<TimetableConflictResponse> conflicts =
                getConflicts(academicSessionId);

        long teacherCount = conflicts.stream()
                .filter(c -> TEACHER_CONFLICT.equals(c.getConflictType()))
                .count();

        long classCount = conflicts.stream()
                .filter(c -> CLASS_CONFLICT.equals(c.getConflictType()))
                .count();

        long roomCount = conflicts.stream()
                .filter(c -> ROOM_CONFLICT.equals(c.getConflictType()))
                .count();

        return TimetableConflictSummaryResponse.builder()
                .totalConflicts((long) conflicts.size())
                .teacherConflicts(teacherCount)
                .classSectionConflicts(classCount)
                .roomConflicts(roomCount)
                .build();
    }
}