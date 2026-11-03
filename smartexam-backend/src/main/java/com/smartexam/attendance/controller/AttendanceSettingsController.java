
package com.smartexam.attendance.controller;

import com.smartexam.attendance.dto.AttendanceSettingsRequest;
import com.smartexam.attendance.dto.AttendanceSettingsResponse;
import com.smartexam.attendance.service.AttendanceSettingsService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/attendance-settings")
@RequiredArgsConstructor
public class AttendanceSettingsController {

    private final AttendanceSettingsService attendanceSettingsService;

    /**
     * Get attendance settings for the authenticated organization.
     */
    @GetMapping
    public ResponseEntity<AttendanceSettingsResponse> getSettings() {

        AttendanceSettingsResponse response =
                attendanceSettingsService.getSettings();

        return ResponseEntity.ok(response);
    }

    /**
     * Create or update attendance settings for the authenticated organization.
     */
    @PutMapping
    public ResponseEntity<AttendanceSettingsResponse> saveSettings(
            @Valid @RequestBody AttendanceSettingsRequest request) {

        AttendanceSettingsResponse response =
                attendanceSettingsService.saveSettings(request);

        return ResponseEntity.status(HttpStatus.OK).body(response);
    }
}
