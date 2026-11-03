
package com.smartexam.timetable.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TimetableBreakRequest {

    @NotBlank(message = "Break name is required")
    private String breakName;

    @NotNull(message = "Break start time is required")
    private LocalTime startTime;

    @NotNull(message = "Break end time is required")
    private LocalTime endTime;

    @Builder.Default
    private Integer displayOrder = 0;
}
