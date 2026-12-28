package com.smartexam.fees.refund.dto;

import com.smartexam.fees.refund.entity.FeeRefundStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter @AllArgsConstructor
public class FeeRefundResponse {
    private Long id;
    private String refundNumber;
    private Long paymentId;
    private String receiptNumber;
    private String studentName;
    private String rollNo;
    private BigDecimal paymentAmount;
    private BigDecimal previouslyRefunded;
    private BigDecimal refundableBalance;
    private BigDecimal refundAmount;
    private String reason;
    private FeeRefundStatus status;
    private String decisionNotes;
    private LocalDateTime requestedAt;
    private LocalDateTime processedAt;
}
