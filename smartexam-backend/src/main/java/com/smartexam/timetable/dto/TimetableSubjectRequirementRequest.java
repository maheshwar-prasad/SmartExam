
package com.smartexam.timetable.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TimetableSubjectRequirementRequest {

    @NotNull(message = "Teacher subject assignment is required")
    private Long teacherSubjectAssignmentId;

    @NotNull(message = "Periods per week is required")
    @Min(value = 1, message = "At least one period per week is required")
    private Integer periodsPerWeek;
}
