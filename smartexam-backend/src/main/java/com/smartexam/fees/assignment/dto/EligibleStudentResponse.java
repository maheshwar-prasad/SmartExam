package com.smartexam.fees.assignment.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class EligibleStudentResponse {
    private Long enrollmentId;
    private Long studentId;
    private String firstName;
    private String lastName;
    private String rollNo;
    private Long classRoomId;
    private Long sectionId;
    private Long academicSessionId;
}
