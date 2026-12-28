package com.smartexam.fees.concession.dto;

import com.smartexam.fees.concession.entity.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter @AllArgsConstructor
public class DiscountScholarshipResponse {
    private Long id;
    private Long enrollmentId;
    private Long studentId;
    private String studentName;
    private String rollNo;
    private Long feeStructureId;
    private String feeStructureName;
    private ConcessionType concessionType;
    private String title;
    private ConcessionValueType valueType;
    private BigDecimal value;
    private String reason;
    private LocalDate effectiveFrom;
    private LocalDate effectiveTo;
    private ConcessionStatus status;
    private String decisionNotes;
    private LocalDateTime decidedAt;
    private LocalDateTime createdAt;
    private Boolean active;
}
