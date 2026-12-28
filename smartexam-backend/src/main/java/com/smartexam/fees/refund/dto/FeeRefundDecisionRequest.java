package com.smartexam.fees.refund.dto;

import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter @Setter
public class FeeRefundDecisionRequest {
    @Size(max = 500) private String decisionNotes;
}
