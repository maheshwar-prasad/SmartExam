package com.smartexam.fees.structure.dto;

import com.smartexam.fees.category.enums.FeeFrequency;
import com.smartexam.fees.structure.enums.LateFeeType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record FeeStructureResponse(
    Long id,
    Long organizationId,
    Long academicSessionId,
    String academicSessionName,
    Long feeCategoryId,
    String feeCategoryName,
    String feeCategoryCode,
    Long classRoomId,
    String classRoomName,
    Long sectionId,
    String sectionName,
    String name,
    FeeFrequency frequency,
    BigDecimal amount,
    Integer dueDay,
    LateFeeType lateFeeType,
    BigDecimal lateFeeValue,
    Integer graceDays,
    LocalDate effectiveFrom,
    LocalDate effectiveTo,
    String description,
    Boolean active,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {}
