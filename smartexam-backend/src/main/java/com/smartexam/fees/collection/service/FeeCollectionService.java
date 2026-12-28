package com.smartexam.fees.collection.service;

import com.smartexam.fees.collection.dto.CollectFeeRequest;
import com.smartexam.fees.collection.dto.FeePaymentHistoryResponse;
import com.smartexam.fees.collection.dto.FeePaymentResponse;
import com.smartexam.fees.collection.dto.OutstandingFeeDueResponse;
import com.smartexam.fees.collection.entity.FeePaymentMethod;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.util.List;

public interface FeeCollectionService {
    List<OutstandingFeeDueResponse> getOutstandingDues(String search);
    FeePaymentResponse collect(CollectFeeRequest request);
    FeePaymentResponse getReceipt(Long paymentId);
    Page<FeePaymentHistoryResponse> getPaymentHistory(
            String search,
            LocalDate fromDate,
            LocalDate toDate,
            FeePaymentMethod method,
            Pageable pageable
    );
}
