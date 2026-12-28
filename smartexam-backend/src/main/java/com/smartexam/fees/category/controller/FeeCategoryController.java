package com.smartexam.fees.category.controller;

import com.smartexam.auth.dto.ApiMessage;
import com.smartexam.fees.category.dto.FeeCategoryRequest;
import com.smartexam.fees.category.dto.FeeCategoryResponse;
import com.smartexam.fees.category.service.FeeCategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/fees/categories")
@RequiredArgsConstructor
public class FeeCategoryController {

    private final FeeCategoryService service;

    @PostMapping
    public ResponseEntity<FeeCategoryResponse> create(
            @Valid @RequestBody FeeCategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @GetMapping
    public ResponseEntity<Page<FeeCategoryResponse>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Sort sort = "desc".equalsIgnoreCase(direction)
            ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();

        return ResponseEntity.ok(service.getAll(PageRequest.of(safePage, safeSize, sort)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FeeCategoryResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FeeCategoryResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody FeeCategoryRequest request) {
        return ResponseEntity.ok(service.update(id, request));
    }

    @PatchMapping("/{id}/activate")
    public ResponseEntity<ApiMessage> activate(@PathVariable Long id) {
        service.activate(id);
        return ResponseEntity.ok(ApiMessage.builder()
            .success(true).message("Fee category activated successfully").build());
    }

    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<ApiMessage> deactivate(@PathVariable Long id) {
        service.deactivate(id);
        return ResponseEntity.ok(ApiMessage.builder()
            .success(true).message("Fee category deactivated successfully").build());
    }
}
