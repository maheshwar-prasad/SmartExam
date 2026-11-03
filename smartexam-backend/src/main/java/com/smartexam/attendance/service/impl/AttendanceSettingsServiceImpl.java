
package com.smartexam.attendance.service.impl;

import com.smartexam.attendance.dto.AttendanceSettingsRequest;
import com.smartexam.attendance.dto.AttendanceSettingsResponse;
import com.smartexam.attendance.entity.AttendanceSettings;
import com.smartexam.attendance.repository.AttendanceSettingsRepository;
import com.smartexam.attendance.service.AttendanceSettingsService;
import com.smartexam.organization.entity.Organization;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.security.service.CurrentUserService;

import jakarta.transaction.Transactional;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import java.time.LocalTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional
public class AttendanceSettingsServiceImpl
        implements AttendanceSettingsService {

    private final AttendanceSettingsRepository settingsRepository;
    private final OrganizationRepository organizationRepository;
    private final CurrentUserService currentUserService;

    private static final List<String> VALID_DAYS = List.of(
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday"
    );

    @Override
    public AttendanceSettingsResponse getSettings() {

        validateAccess();

        Long organizationId = currentUserService.getOrganizationId();

        AttendanceSettings settings = settingsRepository
                .findByOrganizationIdAndActiveTrue(organizationId)
                .orElseGet(() -> createDefaultSettings(organizationId));

        return mapToResponse(settings);
    }

    @Override
    public AttendanceSettingsResponse saveSettings(
            AttendanceSettingsRequest request) {

        validateAccess();
        validateRequest(request);

        Long organizationId = currentUserService.getOrganizationId();

        AttendanceSettings settings = settingsRepository
                .findByOrganizationIdAndActiveTrue(organizationId)
                .orElseGet(() -> createDefaultSettings(organizationId));

        settings.setStudentAttendanceEnabled(
                request.getStudentAttendanceEnabled());

        settings.setStaffAttendanceEnabled(
                request.getStaffAttendanceEnabled());

        settings.setAllowFutureAttendance(
                request.getAllowFutureAttendance());

        settings.setAllowAttendanceEditing(
                request.getAllowAttendanceEditing());

        settings.setWorkingDays(
                request.getWorkingDays());

        settings.setWeeklyHolidays(
                request.getWeeklyHolidays());

        settings.setLateAfter(
                request.getLateAfter());

        settings.setHalfDayAfter(
                request.getHalfDayAfter());

        settings.setNotifyOnAbsence(
                request.getNotifyOnAbsence());

        settings.setNotifyOnLate(
                request.getNotifyOnLate());

        settings.setUpdatedBy(currentUserService.getUserId());

        AttendanceSettings savedSettings =
                settingsRepository.save(settings);

        return mapToResponse(savedSettings);
    }

    private AttendanceSettings createDefaultSettings(
            Long organizationId) {

        Organization organization = organizationRepository
                .findById(organizationId)
                .orElseThrow(() ->
                        new IllegalStateException(
                                "Organization not found: " + organizationId
                        ));

        AttendanceSettings settings = new AttendanceSettings();

        settings.setOrganization(organization);

        settings.setStudentAttendanceEnabled(true);
        settings.setStaffAttendanceEnabled(true);

        settings.setAllowFutureAttendance(false);
        settings.setAllowAttendanceEditing(true);

        settings.setWorkingDays(List.of(
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday"
        ));

        settings.setWeeklyHolidays(List.of("Sunday"));

        settings.setLateAfter(LocalTime.of(9, 15));
        settings.setHalfDayAfter(LocalTime.NOON);

        settings.setNotifyOnAbsence(true);
        settings.setNotifyOnLate(true);

        settings.setCreatedBy(currentUserService.getUserId());
        settings.setUpdatedBy(currentUserService.getUserId());

        return settingsRepository.save(settings);
    }

    private void validateAccess() {

        if (!currentUserService.isSuperAdmin()
                && !currentUserService.isAdmin()
                && !currentUserService.isOrganizationAdmin()) {


            throw new SecurityException(
                    "Only administrators can manage attendance settings"
            );
        }
    }

    private void validateRequest(AttendanceSettingsRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Attendance settings request cannot be null"
            );
        }

        if (request.getWorkingDays() == null
                || request.getWorkingDays().isEmpty()) {

            throw new IllegalArgumentException(
                    "At least one working day must be selected"
            );
        }

        if (request.getWeeklyHolidays() == null) {
            throw new IllegalArgumentException(
                    "Weekly holidays cannot be null"
            );
        }

        validateDays(request.getWorkingDays(), "Working days");
        validateDays(request.getWeeklyHolidays(), "Weekly holidays");

        Set<String> workingDays =
                new HashSet<>(request.getWorkingDays());

        Set<String> holidays =
                new HashSet<>(request.getWeeklyHolidays());

        if (!java.util.Collections.disjoint(
                workingDays, holidays)) {

            throw new IllegalArgumentException(
                    "A day cannot be both a working day and a weekly holiday"
            );
        }

        if (request.getLateAfter() == null
                || request.getHalfDayAfter() == null) {

            throw new IllegalArgumentException(
                    "Attendance time thresholds are required"
            );
        }

        if (!request.getLateAfter().isBefore(
                request.getHalfDayAfter())) {

            throw new IllegalArgumentException(
                    "Late arrival time must be earlier than half-day threshold"
            );
        }

        if (request.getStudentAttendanceEnabled() == null
                || request.getStaffAttendanceEnabled() == null
                || request.getAllowFutureAttendance() == null
                || request.getAllowAttendanceEditing() == null
                || request.getNotifyOnAbsence() == null
                || request.getNotifyOnLate() == null) {

            throw new IllegalArgumentException(
                    "All attendance setting flags are required"
            );
        }
    }

    private void validateDays(List<String> days, String fieldName) {

        Set<String> uniqueDays = new HashSet<>(days);

        if (uniqueDays.size() != days.size()) {
            throw new IllegalArgumentException(
                    fieldName + " contains duplicate days"
            );
        }

        for (String day : days) {

            if (!VALID_DAYS.contains(day)) {
                throw new IllegalArgumentException(
                        "Invalid day in " + fieldName + ": " + day
                );
            }
        }
    }

    private AttendanceSettingsResponse mapToResponse(
            AttendanceSettings settings) {

        return AttendanceSettingsResponse.builder()
                .id(settings.getId())
                .organizationId(
                        settings.getOrganization().getId())
                .studentAttendanceEnabled(
                        settings.getStudentAttendanceEnabled())
                .staffAttendanceEnabled(
                        settings.getStaffAttendanceEnabled())
                .allowFutureAttendance(
                        settings.getAllowFutureAttendance())
                .allowAttendanceEditing(
                        settings.getAllowAttendanceEditing())
                .workingDays(settings.getWorkingDays())
                .weeklyHolidays(settings.getWeeklyHolidays())
                .lateAfter(settings.getLateAfter())
                .halfDayAfter(settings.getHalfDayAfter())
                .notifyOnAbsence(settings.getNotifyOnAbsence())
                .notifyOnLate(settings.getNotifyOnLate())
                .build();
    }
}
