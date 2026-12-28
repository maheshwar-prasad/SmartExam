package com.smartexam.fees.assignment.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@AllArgsConstructor
public class StudentFeeAssignmentResponse {
    private Long id;
    private Long enrollmentId;
    private Long studentId;
    private String studentName;
    private String rollNo;
    private Long feeStructureId;
    private String feeStructureName;
    private String feeCategoryName;
    private Long academicSessionId;
    private String academicSessionName;
    private BigDecimal assignedAmount;
    private LocalDate assignedOn;
    private Boolean active;
}
