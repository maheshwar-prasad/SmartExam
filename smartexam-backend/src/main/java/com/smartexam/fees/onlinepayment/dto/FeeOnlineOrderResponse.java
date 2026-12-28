package com.smartexam.fees.onlinepayment.dto;
import java.math.BigDecimal;
public record FeeOnlineOrderResponse(Long onlineOrderId,String razorpayKeyId,String razorpayOrderId,BigDecimal amount,Long amountInPaise,String currency,String status,Long feePaymentId,String receiptNumber) {}
