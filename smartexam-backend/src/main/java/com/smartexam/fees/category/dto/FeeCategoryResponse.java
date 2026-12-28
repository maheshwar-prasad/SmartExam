package com.smartexam.fees.category.dto;

import com.smartexam.fees.category.enums.FeeCategoryType;
import com.smartexam.fees.category.enums.FeeFrequency;
import java.time.LocalDateTime;

public record FeeCategoryResponse(
    Long id,
    Long organizationId,
    String name,
    String code,
    FeeCategoryType categoryType,
    FeeFrequency frequency,
    Boolean mandatory,
    Boolean refundable,
    Boolean taxApplicable,
    String description,
    Boolean active,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {}
