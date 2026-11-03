package com.smartexam.timetable.service;

import com.smartexam.timetable.dto.TimetableGenerationRequest;
import com.smartexam.timetable.dto.TimetableGenerationResponse;

public interface TimetableGeneratorService {

    TimetableGenerationResponse generatePreview(
            TimetableGenerationRequest request
    );

    TimetableGenerationResponse publishTimetable(
            TimetableGenerationRequest request
    );
}