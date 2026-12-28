package com.smartexam.fees.concession.controller;

import com.smartexam.fees.concession.dto.*;
import com.smartexam.fees.concession.service.DiscountScholarshipService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/fees/concessions")
@RequiredArgsConstructor
public class DiscountScholarshipController {
    private final DiscountScholarshipService service;

    @PostMapping
    public ResponseEntity<DiscountScholarshipResponse> create(@Valid @RequestBody DiscountScholarshipRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @GetMapping
    public ResponseEntity<Page<DiscountScholarshipResponse>> getAll(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(service.getAll(search, status,
                PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                        Sort.by(Sort.Direction.DESC, "createdAt"))));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DiscountScholarshipResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<DiscountScholarshipResponse> update(
            @PathVariable Long id, @Valid @RequestBody DiscountScholarshipRequest request) {
        return ResponseEntity.ok(service.update(id, request));
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<DiscountScholarshipResponse> approve(
            @PathVariable Long id, @RequestBody(required = false) ConcessionDecisionRequest request) {
        return ResponseEntity.ok(service.approve(id, request));
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<DiscountScholarshipResponse> reject(
            @PathVariable Long id, @RequestBody(required = false) ConcessionDecisionRequest request) {
        return ResponseEntity.ok(service.reject(id, request));
    }

    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<Void> deactivate(@PathVariable Long id) {
        service.deactivate(id);
        return ResponseEntity.noContent().build();
    }
}
