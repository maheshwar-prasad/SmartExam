package com.smartexam.fees.concession.dto;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
@Getter @Setter
public class ConcessionDecisionRequest {
    @Size(max = 500) private String decisionNotes;
}
