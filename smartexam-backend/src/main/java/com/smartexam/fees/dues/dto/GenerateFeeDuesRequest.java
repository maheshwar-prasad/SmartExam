package com.smartexam.fees.dues.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GenerateFeeDuesRequest {
    @NotNull
    @Positive
    private Long academicSessionId;

    @NotBlank
    private String billingMonth;
}
