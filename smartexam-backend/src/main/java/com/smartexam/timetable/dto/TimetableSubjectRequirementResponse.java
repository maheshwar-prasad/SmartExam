
package com.smartexam.timetable.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TimetableSubjectRequirementResponse {

    private Long id;

    private Long teacherSubjectAssignmentId;

    private Long teacherId;

    private String teacherName;

    private Long subjectId;

    private String subjectName;

    private Long classRoomId;

    private String classRoomName;

    private Long sectionId;

    private String sectionName;

    private Integer periodsPerWeek;
}
