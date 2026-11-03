package com.smartexam.timetable.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TimetableGenerationRequest {

    @NotNull(message = "Academic session ID is required")
    @Positive
    private Long academicSessionId;
}