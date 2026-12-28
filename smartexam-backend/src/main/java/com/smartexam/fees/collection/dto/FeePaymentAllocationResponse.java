package com.smartexam.fees.collection.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
public class FeePaymentAllocationResponse {
    private Long dueId;
    private String billingPeriod;
    private String feeStructureName;
    private BigDecimal allocatedAmount;
}
