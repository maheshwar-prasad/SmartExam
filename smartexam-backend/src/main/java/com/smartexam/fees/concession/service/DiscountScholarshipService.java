package com.smartexam.fees.concession.service;

import com.smartexam.fees.concession.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface DiscountScholarshipService {
    DiscountScholarshipResponse create(DiscountScholarshipRequest request);
    DiscountScholarshipResponse update(Long id, DiscountScholarshipRequest request);
    DiscountScholarshipResponse getById(Long id);
    Page<DiscountScholarshipResponse> getAll(String search, String status, Pageable pageable);
    DiscountScholarshipResponse approve(Long id, ConcessionDecisionRequest request);
    DiscountScholarshipResponse reject(Long id, ConcessionDecisionRequest request);
    void deactivate(Long id);
}
