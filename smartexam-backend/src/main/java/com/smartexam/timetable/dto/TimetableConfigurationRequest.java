
package com.smartexam.timetable.dto;

import com.smartexam.common.enums.DayOfWeek;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TimetableConfigurationRequest {

    @NotNull(message = "Academic session is required")
    private Long academicSessionId;

    @NotNull(message = "School start time is required")
    private LocalTime schoolStartTime;

    @NotNull(message = "School end time is required")
    private LocalTime schoolEndTime;

    @NotNull(message = "Period duration is required")
    @Min(value = 1, message = "Period duration must be greater than zero")
    private Integer periodDurationMinutes;

    @NotNull(message = "Maximum periods per day is required")
    @Min(value = 1, message = "Maximum periods must be at least one")
    private Integer maxPeriodsPerDay;

    @NotEmpty(message = "Select at least one working day")
    private List<DayOfWeek> workingDays;

    @Valid
    private List<TimetableBreakRequest> breaks;

    @Valid
    private List<TimetableSubjectRequirementRequest> subjectRequirements;
}
