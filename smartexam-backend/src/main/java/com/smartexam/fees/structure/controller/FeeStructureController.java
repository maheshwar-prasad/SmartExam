package com.smartexam.fees.structure.controller;

import com.smartexam.auth.dto.ApiMessage;
import com.smartexam.fees.structure.dto.FeeStructureRequest;
import com.smartexam.fees.structure.dto.FeeStructureResponse;
import com.smartexam.fees.structure.service.FeeStructureService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/fees/structures")
@RequiredArgsConstructor
public class FeeStructureController {

    private final FeeStructureService service;

    @PostMapping
    public ResponseEntity<FeeStructureResponse> create(@Valid @RequestBody FeeStructureRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @GetMapping
    public ResponseEntity<Page<FeeStructureResponse>> getAll(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "name") String sortBy,
        @RequestParam(defaultValue = "asc") String direction
    ) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        String safeSort = switch (sortBy) {
            case "name", "amount", "createdAt", "updatedAt" -> sortBy;
            default -> "name";
        };
        Sort sort = "desc".equalsIgnoreCase(direction)
            ? Sort.by(safeSort).descending() : Sort.by(safeSort).ascending();
        return ResponseEntity.ok(service.getAll(PageRequest.of(safePage, safeSize, sort)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FeeStructureResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FeeStructureResponse> update(
        @PathVariable Long id, @Valid @RequestBody FeeStructureRequest request
    ) {
        return ResponseEntity.ok(service.update(id, request));
    }

    @PatchMapping("/{id}/activate")
    public ResponseEntity<ApiMessage> activate(@PathVariable Long id) {
        service.activate(id);
        return ResponseEntity.ok(ApiMessage.builder().success(true)
            .message("Fee structure activated successfully").build());
    }

    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<ApiMessage> deactivate(@PathVariable Long id) {
        service.deactivate(id);
        return ResponseEntity.ok(ApiMessage.builder().success(true)
            .message("Fee structure deactivated successfully").build());
    }
}
