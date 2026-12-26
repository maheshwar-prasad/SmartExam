
package com.smartexam.timetable.controller;

import com.smartexam.timetable.dto.TimetableRequest;
import com.smartexam.timetable.dto.TimetableResponse;
import com.smartexam.timetable.dto.TimetableSearchRequest;
import com.smartexam.timetable.dto.TimetableUpdateRequest;
import com.smartexam.timetable.service.TimetableService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/timetables")
@RequiredArgsConstructor
@Validated
@Tag(
        name = "Timetable",
        description = "Timetable Management APIs"
)
public class TimetableController {

    private final TimetableService timetableService;

    /*
     * =========================================================
     * CREATE TIMETABLE
     * =========================================================
     */

    @PostMapping
    @Operation(summary = "Create Timetable")
    public ResponseEntity<TimetableResponse> create(
            @Valid @RequestBody TimetableRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(timetableService.create(request));
    }

    /*
     * =========================================================
     * UPDATE TIMETABLE
     * =========================================================
     */

    @PutMapping("/{id}")
    @Operation(summary = "Update Timetable")
    public ResponseEntity<TimetableResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody TimetableUpdateRequest request) {

        return ResponseEntity.ok(
                timetableService.update(id, request)
        );
    }

    /*
     * =========================================================
     * GET TIMETABLE BY ID
     * =========================================================
     */

    @GetMapping("/{id}")
    @Operation(summary = "Get Timetable By Id")
    public ResponseEntity<TimetableResponse> getById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                timetableService.getById(id)
        );
    }

    /*
     * =========================================================
     * GET ALL ACTIVE TIMETABLES
     * =========================================================
     */

    @GetMapping
    @Operation(summary = "Get All Active Timetables")
    public ResponseEntity<List<TimetableResponse>> getAll() {

        return ResponseEntity.ok(
                timetableService.getAll()
        );
    }

    /*
     * =========================================================
     * GET TIMETABLES WITH PAGINATION
     * =========================================================
     */

    @GetMapping("/page")
    @Operation(summary = "Get Timetables With Pagination")
    public ResponseEntity<Page<TimetableResponse>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "dayOfWeek") String sortBy,
            @RequestParam(defaultValue = "ASC") String direction) {

        validatePagination(page, size);

        return ResponseEntity.ok(
                timetableService.getAll(
                        page,
                        size,
                        sortBy,
                        direction
                )
        );
    }

    /*
     * =========================================================
     * SEARCH TIMETABLES
     * =========================================================
     */

    @PostMapping("/search")
    @Operation(summary = "Search Timetables")
    public ResponseEntity<Page<TimetableResponse>> search(
            @Valid @RequestBody TimetableSearchRequest request) {

        validatePagination(
                request.getPage(),
                request.getSize()
        );

        return ResponseEntity.ok(
                timetableService.search(request)
        );
    }

    /*
     * =========================================================
     * ACTIVATE TIMETABLE
     * =========================================================
     */

    @PatchMapping("/{id}/activate")
    @Operation(summary = "Activate Timetable")
    public ResponseEntity<TimetableResponse> activate(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                timetableService.activate(id)
        );
    }

    /*
     * =========================================================
     * DEACTIVATE TIMETABLE
     * =========================================================
     */

    @PatchMapping("/{id}/deactivate")
    @Operation(summary = "Deactivate Timetable")
    public ResponseEntity<TimetableResponse> deactivate(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                timetableService.deactivate(id)
        );
    }

    /*
     * =========================================================
     * DELETE TIMETABLE
     * =========================================================
     */

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete Timetable")
    public ResponseEntity<Void> delete(
            @PathVariable Long id) {

        timetableService.delete(id);

        return ResponseEntity.noContent().build();
    }

    /*
     * =========================================================
     * PAGINATION VALIDATION
     * =========================================================
     */

    private void validatePagination(int page, int size) {

        if (page < 0) {
            throw new IllegalArgumentException(
                    "Page number cannot be negative."
            );
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page size must be between 1 and 100."
            );
        }
    }
}
