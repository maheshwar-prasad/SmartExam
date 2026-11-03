
package com.smartexam.attendance.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.AssertTrue;
import lombok.*;

import java.time.LocalTime;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceSettingsRequest {

    @NotNull
    private Boolean studentAttendanceEnabled;

    @NotNull
    private Boolean staffAttendanceEnabled;

    @NotNull
    private Boolean allowFutureAttendance;

    @NotNull
    private Boolean allowAttendanceEditing;

    @NotEmpty
    private List<String> workingDays;

    @NotNull
    private List<String> weeklyHolidays;

    @NotNull
    private LocalTime lateAfter;

    @NotNull
    private LocalTime halfDayAfter;

    @NotNull
    private Boolean notifyOnAbsence;

    @NotNull
    private Boolean notifyOnLate;

    @AssertTrue(message = "Late arrival time must be earlier than half-day threshold")
    public boolean isValidAttendanceTimes() {
        return lateAfter == null
                || halfDayAfter == null
                || lateAfter.isBefore(halfDayAfter);
    }
}
