package com.smartexam.fees.category.dto;

import com.smartexam.fees.category.enums.FeeCategoryType;
import com.smartexam.fees.category.enums.FeeFrequency;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class FeeCategoryRequest {

    @NotBlank
    @Size(max = 100)
    private String name;

    @NotBlank
    @Size(max = 30)
    private String code;

    @NotNull
    private FeeCategoryType categoryType;

    @NotNull
    private FeeFrequency frequency;

    @NotNull
    private Boolean mandatory;

    @NotNull
    private Boolean refundable;

    @NotNull
    private Boolean taxApplicable;

    @Size(max = 500)
    private String description;
}
