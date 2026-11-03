package com.smartexam.timetable.service;

import com.smartexam.timetable.dto.TimetableConflictResponse;
import com.smartexam.timetable.dto.TimetableConflictSummaryResponse;

import java.util.List;

public interface TimetableConflictService {

    List<TimetableConflictResponse> getConflicts(
            Long academicSessionId
    );

    TimetableConflictSummaryResponse getConflictSummary(
            Long academicSessionId
    );
}