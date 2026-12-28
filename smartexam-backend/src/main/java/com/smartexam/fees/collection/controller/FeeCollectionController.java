package com.smartexam.fees.collection.controller;

import com.smartexam.fees.collection.dto.CollectFeeRequest;
import com.smartexam.fees.collection.dto.FeePaymentHistoryResponse;
import com.smartexam.fees.collection.dto.FeePaymentResponse;
import com.smartexam.fees.collection.dto.OutstandingFeeDueResponse;
import com.smartexam.fees.collection.entity.FeePaymentMethod;
import com.smartexam.fees.collection.service.FeeCollectionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/fees/collections")
@RequiredArgsConstructor
public class FeeCollectionController {

    private final FeeCollectionService service;

    @GetMapping("/dues")
    public ResponseEntity<List<OutstandingFeeDueResponse>> getOutstandingDues(
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(service.getOutstandingDues(search));
    }

    @PostMapping
    public ResponseEntity<FeePaymentResponse> collect(@Valid @RequestBody CollectFeeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.collect(request));
    }

    @GetMapping("/{paymentId}/receipt")
    public ResponseEntity<FeePaymentResponse> getReceipt(@PathVariable Long paymentId) {
        return ResponseEntity.ok(service.getReceipt(paymentId));
    }


    @GetMapping("/history")
    public ResponseEntity<Page<FeePaymentHistoryResponse>> getPaymentHistory(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) LocalDate fromDate,
            @RequestParam(required = false) LocalDate toDate,
            @RequestParam(required = false) FeePaymentMethod method,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        if (page < 0 || size < 1 || size > 100) {
            throw new IllegalArgumentException("Invalid pagination values.");
        }

        Pageable pageable = PageRequest.of(page, size);

        return ResponseEntity.ok(
                service.getPaymentHistory(
                        search, fromDate, toDate, method, pageable
                )
        );
    }

}
