package com.smartexam.fees.concession.dto;

import com.smartexam.fees.concession.entity.*;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDate;

@Getter @Setter
public class DiscountScholarshipRequest {
    @NotNull private Long enrollmentId;
    private Long feeStructureId;
    @NotNull private ConcessionType concessionType;
    @NotBlank @Size(max = 140) private String title;
    @NotNull private ConcessionValueType valueType;
    @NotNull @DecimalMin(value = "0.01") private BigDecimal value;
    @NotBlank @Size(max = 500) private String reason;
    @NotNull private LocalDate effectiveFrom;
    private LocalDate effectiveTo;
}
