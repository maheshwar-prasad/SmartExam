package com.smartexam.timetable.dto;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TimetableConflictSummaryResponse {

    private Long totalConflicts;

    private Long teacherConflicts;

    private Long classSectionConflicts;

    private Long roomConflicts;
}