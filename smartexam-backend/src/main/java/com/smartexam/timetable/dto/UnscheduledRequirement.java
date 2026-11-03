package com.smartexam.timetable.dto;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UnscheduledRequirement {

    private Long teacherSubjectAssignmentId;

    private String teacherName;
    private String subjectName;
    private String classRoomName;
    private String sectionName;

    private Integer requiredPeriods;
    private Integer scheduledPeriods;
    private Integer unscheduledPeriods;

    private String reason;
}