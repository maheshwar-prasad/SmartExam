package com.smartexam.timetable.dto;

import com.smartexam.common.enums.DayOfWeek;
import lombok.*;

import java.time.LocalTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GeneratedTimetableSlot {

    private Long teacherSubjectAssignmentId;

    private Long teacherId;
    private String teacherName;

    private Long subjectId;
    private String subjectName;

    private Long classRoomId;
    private String classRoomName;

    private Long sectionId;
    private String sectionName;

    private DayOfWeek dayOfWeek;

    private LocalTime startTime;
    private LocalTime endTime;

    private String roomNumber;
    private String source;
}