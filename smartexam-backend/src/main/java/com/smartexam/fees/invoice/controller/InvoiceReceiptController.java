package com.smartexam.fees.invoice.controller;

import com.smartexam.fees.invoice.dto.InvoiceReceiptResponse;
import com.smartexam.fees.invoice.service.InvoiceReceiptService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/fees/invoices")
@RequiredArgsConstructor
public class InvoiceReceiptController {
    private final InvoiceReceiptService service;

    @GetMapping
    public ResponseEntity<Page<InvoiceReceiptResponse>> getAll(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw new IllegalArgumentException("Invalid pagination values.");
        }
        return ResponseEntity.ok(service.getAll(
                search, PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "paidAt"))));
    }

    @GetMapping("/{paymentId}")
    public ResponseEntity<InvoiceReceiptResponse> getByPaymentId(@PathVariable Long paymentId) {
        return ResponseEntity.ok(service.getByPaymentId(paymentId));
    }
}
