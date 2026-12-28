package com.smartexam.fees.assignment.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class StudentFeeAssignmentRequest {

    @NotNull
    @Positive
    private Long feeStructureId;

    @NotEmpty
    private List<@NotNull @Positive Long> enrollmentIds;
}
