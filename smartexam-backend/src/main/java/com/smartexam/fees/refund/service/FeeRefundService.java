package com.smartexam.fees.refund.service;

import com.smartexam.fees.refund.dto.*;
import org.springframework.data.domain.Page;

public interface FeeRefundService {
    FeeRefundResponse create(FeeRefundRequest request);
    Page<FeeRefundResponse> getAll(String search, String status, int page, int size);
    FeeRefundResponse getById(Long id);
    FeeRefundResponse approve(Long id, FeeRefundDecisionRequest request);
    FeeRefundResponse reject(Long id, FeeRefundDecisionRequest request);
    FeeRefundResponse process(Long id, FeeRefundDecisionRequest request);
}
