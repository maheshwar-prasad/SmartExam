package com.smartexam.timetable.controller;

import com.smartexam.timetable.dto.TimetableGenerationRequest;
import com.smartexam.timetable.dto.TimetableGenerationResponse;
import com.smartexam.timetable.service.TimetableGeneratorService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/timetable-generator")
@RequiredArgsConstructor
public class TimetableGeneratorController {

    private final TimetableGeneratorService generatorService;

    @PostMapping("/preview")
    public ResponseEntity<TimetableGenerationResponse> generatePreview(
            @Valid @RequestBody TimetableGenerationRequest request
    ) {

        return ResponseEntity.ok(
                generatorService.generatePreview(request)
        );
    }

    @PostMapping("/publish")
    public ResponseEntity<TimetableGenerationResponse> publishTimetable(
            @Valid @RequestBody TimetableGenerationRequest request) {

        return ResponseEntity.ok(
                generatorService.publishTimetable(request)
        );
    }
}