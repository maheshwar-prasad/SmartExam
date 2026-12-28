package com.smartexam.fees.dues.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@AllArgsConstructor
public class FeeDuesPreviewResponse {
    private Long academicSessionId;
    private String billingMonth;
    private int eligibleAssignments;
    private int alreadyGenerated;
    private BigDecimal totalAmount;
    private List<FeeDueRowResponse> rows;
}
