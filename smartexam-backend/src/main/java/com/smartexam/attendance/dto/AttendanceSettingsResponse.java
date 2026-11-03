
package com.smartexam.attendance.dto;

import lombok.*;

import java.time.LocalTime;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceSettingsResponse {

    private Long id;
    private Long organizationId;

    private Boolean studentAttendanceEnabled;
    private Boolean staffAttendanceEnabled;

    private Boolean allowFutureAttendance;
    private Boolean allowAttendanceEditing;

    private List<String> workingDays;
    private List<String> weeklyHolidays;

    private LocalTime lateAfter;
    private LocalTime halfDayAfter;

    private Boolean notifyOnAbsence;
    private Boolean notifyOnLate;
}
