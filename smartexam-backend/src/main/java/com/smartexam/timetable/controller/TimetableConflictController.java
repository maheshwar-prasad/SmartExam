package com.smartexam.timetable.controller;

import com.smartexam.timetable.dto.TimetableConflictResponse;
import com.smartexam.timetable.dto.TimetableConflictSummaryResponse;
import com.smartexam.timetable.service.TimetableConflictService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/timetable-conflicts")
@RequiredArgsConstructor
public class TimetableConflictController {

    private final TimetableConflictService conflictService;

    @GetMapping
    public ResponseEntity<List<TimetableConflictResponse>> getConflicts(
            @RequestParam(required = false) Long academicSessionId) {

        return ResponseEntity.ok(
                conflictService.getConflicts(academicSessionId)
        );
    }

    @GetMapping("/summary")
    public ResponseEntity<TimetableConflictSummaryResponse> getSummary(
            @RequestParam(required = false) Long academicSessionId) {

        return ResponseEntity.ok(
                conflictService.getConflictSummary(academicSessionId)
        );
    }
}