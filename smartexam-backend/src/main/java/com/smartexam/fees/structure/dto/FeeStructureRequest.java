package com.smartexam.fees.structure.dto;

import com.smartexam.fees.category.enums.FeeFrequency;
import com.smartexam.fees.structure.enums.LateFeeType;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class FeeStructureRequest {

    @NotNull
    @Positive
    private Long academicSessionId;

    @NotNull
    @Positive
    private Long feeCategoryId;

    @NotNull
    @Positive
    private Long classRoomId;

    private Long sectionId;

    @NotBlank
    @Size(max = 120)
    private String name;

    @NotNull
    private FeeFrequency frequency;

    @NotNull
    @DecimalMin("0.01")
    @Digits(integer = 10, fraction = 2)
    private BigDecimal amount;

    @NotNull
    @Min(1)
    @Max(31)
    private Integer dueDay;

    @NotNull
    private LateFeeType lateFeeType;

    @NotNull
    @DecimalMin("0.00")
    @Digits(integer = 10, fraction = 2)
    private BigDecimal lateFeeValue;

    @NotNull
    @Min(0)
    @Max(365)
    private Integer graceDays;

    private LocalDate effectiveFrom;
    private LocalDate effectiveTo;

    @Size(max = 500)
    private String description;
}
