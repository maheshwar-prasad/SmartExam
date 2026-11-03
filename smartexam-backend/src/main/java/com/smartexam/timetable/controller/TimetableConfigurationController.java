
package com.smartexam.timetable.controller;

import com.smartexam.timetable.dto.TimetableConfigurationRequest;
import com.smartexam.timetable.dto.TimetableConfigurationResponse;
import com.smartexam.timetable.service.TimetableConfigurationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/timetable-configurations")
@RequiredArgsConstructor
public class TimetableConfigurationController {

    private final TimetableConfigurationService configurationService;

    /**
     * Create or update timetable configuration.
     */
    @PostMapping
    public ResponseEntity<TimetableConfigurationResponse> save(
            @Valid @RequestBody TimetableConfigurationRequest request) {

        TimetableConfigurationResponse response =
                configurationService.save(request);

        return ResponseEntity
                .status(HttpStatus.OK)
                .body(response);
    }

    /**
     * Get configuration by academic session.
     */
    @GetMapping("/academic-session/{academicSessionId}")
    public ResponseEntity<TimetableConfigurationResponse> getByAcademicSession(
            @PathVariable Long academicSessionId) {
        System.out.println("*********************************************");
        return ResponseEntity.ok(
                configurationService.getByAcademicSession(
                        academicSessionId));
    }

    /**
     * Get configuration by ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<TimetableConfigurationResponse> getById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                configurationService.getById(id));
    }
}
