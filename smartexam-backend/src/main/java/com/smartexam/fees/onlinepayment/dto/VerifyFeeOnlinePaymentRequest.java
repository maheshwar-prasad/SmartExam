package com.smartexam.fees.onlinepayment.dto;
import jakarta.validation.constraints.NotBlank;
public record VerifyFeeOnlinePaymentRequest(@NotBlank String razorpayOrderId,@NotBlank String razorpayPaymentId,@NotBlank String razorpaySignature) {}
