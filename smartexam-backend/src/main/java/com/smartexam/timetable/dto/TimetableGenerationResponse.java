package com.smartexam.timetable.dto;

import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TimetableGenerationResponse {

    private Long academicSessionId;

    private String status;

    private Integer totalRequiredPeriods;
    private Integer scheduledPeriods;
    private Integer unscheduledPeriods;

    private List<GeneratedTimetableSlot> slots;

    private List<UnscheduledRequirement> unscheduledRequirements;

    private List<String> warnings;
}