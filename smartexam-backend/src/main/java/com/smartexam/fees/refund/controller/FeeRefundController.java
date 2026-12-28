package com.smartexam.fees.refund.controller;

import com.smartexam.fees.refund.dto.*;
import com.smartexam.fees.refund.service.FeeRefundService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/fees/refunds")
@RequiredArgsConstructor
public class FeeRefundController {
    private final FeeRefundService service;

    @PostMapping
    public ResponseEntity<FeeRefundResponse> create(@Valid @RequestBody FeeRefundRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @GetMapping
    public ResponseEntity<?> getAll(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(service.getAll(search, status, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FeeRefundResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<FeeRefundResponse> approve(
            @PathVariable Long id,
            @RequestBody(required = false) FeeRefundDecisionRequest request) {
        return ResponseEntity.ok(service.approve(id, request));
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<FeeRefundResponse> reject(
            @PathVariable Long id,
            @RequestBody(required = false) FeeRefundDecisionRequest request) {
        return ResponseEntity.ok(service.reject(id, request));
    }

    @PatchMapping("/{id}/process")
    public ResponseEntity<FeeRefundResponse> process(
            @PathVariable Long id,
            @RequestBody(required = false) FeeRefundDecisionRequest request) {
        return ResponseEntity.ok(service.process(id, request));
    }
}
