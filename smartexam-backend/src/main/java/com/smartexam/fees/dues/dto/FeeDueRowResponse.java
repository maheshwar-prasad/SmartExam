package com.smartexam.fees.dues.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@AllArgsConstructor
public class FeeDueRowResponse {
    private Long assignmentId;
    private Long enrollmentId;
    private Long studentId;
    private String studentName;
    private String rollNo;
    private Long feeStructureId;
    private String feeStructureName;
    private String feeCategoryName;
    private String billingPeriod;
    private LocalDate dueDate;
    private BigDecimal amount;
    private String status;
    private BigDecimal originalAmount;
    private BigDecimal concessionAmount;
}
