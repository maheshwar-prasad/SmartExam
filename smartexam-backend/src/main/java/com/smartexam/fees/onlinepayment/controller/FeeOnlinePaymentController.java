package com.smartexam.fees.onlinepayment.controller;

import com.smartexam.fees.onlinepayment.dto.CreateFeeOnlineOrderRequest;
import com.smartexam.fees.onlinepayment.dto.FeeOnlineOrderResponse;
import com.smartexam.fees.onlinepayment.dto.VerifyFeeOnlinePaymentRequest;
import com.smartexam.fees.onlinepayment.service.FeeOnlinePaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/fees/online-payments")
@RequiredArgsConstructor
public class FeeOnlinePaymentController {
    private final FeeOnlinePaymentService service;

    @PostMapping("/orders")
    public ResponseEntity<FeeOnlineOrderResponse> create(@Valid @RequestBody CreateFeeOnlineOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createOrder(request));
    }

    @PostMapping("/verify")
    public ResponseEntity<FeeOnlineOrderResponse> verify(@Valid @RequestBody VerifyFeeOnlinePaymentRequest request) {
        return ResponseEntity.ok(service.verify(request));
    }

    @GetMapping("/orders")
    public ResponseEntity<List<FeeOnlineOrderResponse>> recent() {
        return ResponseEntity.ok(service.recentOrders());
    }
}
