package com.smartexam.fees.invoice.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import java.math.BigDecimal;

@Getter
@AllArgsConstructor
public class InvoiceReceiptLineResponse {
    private Long dueId;
    private String billingPeriod;
    private String feeStructureName;
    private BigDecimal amount;
}
