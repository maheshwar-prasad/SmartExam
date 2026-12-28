package com.smartexam.fees.dues.controller;

import com.smartexam.fees.dues.dto.*;
import com.smartexam.fees.dues.service.FeeDuesService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/fees/dues")
@RequiredArgsConstructor
public class FeeDuesController {

    private final FeeDuesService service;

    @PostMapping("/preview")
    public ResponseEntity<FeeDuesPreviewResponse> preview(
            @Valid @RequestBody GenerateFeeDuesRequest request) {
        return ResponseEntity.ok(service.preview(request));
    }

    @PostMapping("/generate")
    public ResponseEntity<GenerateFeeDuesResponse> generate(
            @Valid @RequestBody GenerateFeeDuesRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.generate(request));
    }

    @GetMapping
    public ResponseEntity<List<FeeDueRowResponse>> getDues(
            @RequestParam Long academicSessionId,
            @RequestParam String billingMonth) {
        return ResponseEntity.ok(service.getDues(academicSessionId, billingMonth));
    }
}
