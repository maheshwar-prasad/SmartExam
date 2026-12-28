package com.smartexam.fees.collection.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@AllArgsConstructor
public class OutstandingFeeDueResponse {
    private Long dueId;
    private Long enrollmentId;
    private String studentName;
    private String rollNo;
    private String billingPeriod;
    private String feeStructureName;
    private String feeCategoryName;
    private LocalDate dueDate;
    private BigDecimal amount;
    private BigDecimal paidAmount;
    private BigDecimal balance;
    private String status;
}
