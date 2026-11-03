
package com.smartexam.attendance.service;

import com.smartexam.attendance.dto.AttendanceSettingsRequest;
import com.smartexam.attendance.dto.AttendanceSettingsResponse;

public interface AttendanceSettingsService {

    AttendanceSettingsResponse getSettings();

    AttendanceSettingsResponse saveSettings(
            AttendanceSettingsRequest request
    );
}
