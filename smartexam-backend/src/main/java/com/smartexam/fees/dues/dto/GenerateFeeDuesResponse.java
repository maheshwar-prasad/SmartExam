package com.smartexam.fees.dues.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
public class GenerateFeeDuesResponse {
    private String billingMonth;
    private int generatedCount;
    private int skippedCount;
    private BigDecimal generatedAmount;
    private String message;
}
