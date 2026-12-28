package com.smartexam.fees.invoice.service;

import com.smartexam.fees.invoice.dto.InvoiceReceiptResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface InvoiceReceiptService {
    Page<InvoiceReceiptResponse> getAll(String search, Pageable pageable);
    InvoiceReceiptResponse getByPaymentId(Long paymentId);
}
