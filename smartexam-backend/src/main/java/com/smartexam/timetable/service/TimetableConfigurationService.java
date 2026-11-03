
package com.smartexam.timetable.service;

import com.smartexam.timetable.dto.TimetableConfigurationRequest;
import com.smartexam.timetable.dto.TimetableConfigurationResponse;

public interface TimetableConfigurationService {

    TimetableConfigurationResponse save(
            TimetableConfigurationRequest request
    );

    TimetableConfigurationResponse getByAcademicSession(
            Long academicSessionId
    );

    TimetableConfigurationResponse getById(Long id);
}
