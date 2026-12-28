
package com.smartexam.fees.collection.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@AllArgsConstructor
public class FeePaymentHistoryResponse {

    private Long paymentId;
    private String receiptNumber;
    private String studentName;
    private String rollNo;
    private BigDecimal amount;
    private String paymentMethod;
    private String transactionReference;
    private String remarks;
    private LocalDateTime paidAt;
    private List<FeePaymentAllocationResponse> allocations;
}
