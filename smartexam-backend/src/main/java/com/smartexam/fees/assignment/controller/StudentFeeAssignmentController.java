package com.smartexam.fees.assignment.controller;

import com.smartexam.fees.assignment.dto.EligibleStudentResponse;
import com.smartexam.fees.assignment.dto.StudentFeeAssignmentRequest;
import com.smartexam.fees.assignment.dto.StudentFeeAssignmentResponse;
import com.smartexam.fees.assignment.service.StudentFeeAssignmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/fees/assignments")
@RequiredArgsConstructor
public class StudentFeeAssignmentController {

    private final StudentFeeAssignmentService service;

    @GetMapping("/eligible")
    public ResponseEntity<List<EligibleStudentResponse>> getEligibleStudents(
            @RequestParam Long academicSessionId,
            @RequestParam Long classRoomId,
            @RequestParam(required = false) Long sectionId) {
        return ResponseEntity.ok(service.getEligibleStudents(academicSessionId, classRoomId, sectionId));
    }

    @GetMapping
    public ResponseEntity<List<StudentFeeAssignmentResponse>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @PostMapping("/bulk")
    public ResponseEntity<List<StudentFeeAssignmentResponse>> assign(
            @Valid @RequestBody StudentFeeAssignmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.assign(request));
    }
}
