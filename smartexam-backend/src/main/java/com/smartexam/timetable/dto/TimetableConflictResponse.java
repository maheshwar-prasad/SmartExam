package com.smartexam.timetable.dto;

import lombok.*;

import java.time.LocalTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TimetableConflictResponse {

    private String conflictType;
    private String description;

    private String dayOfWeek;

    private LocalTime conflictStartTime;
    private LocalTime conflictEndTime;

    private Long firstTimetableId;
    private Long firstAssignmentId;
    private String firstTeacherName;
    private String firstSubjectName;
    private String firstClassName;
    private String firstSectionName;
    private String firstRoomNumber;

    private Long secondTimetableId;
    private Long secondAssignmentId;
    private String secondTeacherName;
    private String secondSubjectName;
    private String secondClassName;
    private String secondSectionName;
    private String secondRoomNumber;
}