
package com.smartexam.timetable.dto;

import com.smartexam.common.enums.DayOfWeek;
import lombok.*;

import java.time.LocalTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TimetableConfigurationResponse {

    private Long id;

    private Long academicSessionId;

    private String academicSessionName;

    private LocalTime schoolStartTime;

    private LocalTime schoolEndTime;

    private Integer periodDurationMinutes;

    private Integer maxPeriodsPerDay;

    private List<DayOfWeek> workingDays;

    private Boolean active;

    private List<TimetableBreakResponse> breaks;

    private List<TimetableSubjectRequirementResponse> subjectRequirements;
}
