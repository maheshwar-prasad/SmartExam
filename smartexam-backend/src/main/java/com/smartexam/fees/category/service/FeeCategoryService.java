package com.smartexam.fees.category.service;

import com.smartexam.fees.category.dto.FeeCategoryRequest;
import com.smartexam.fees.category.dto.FeeCategoryResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface FeeCategoryService {
    FeeCategoryResponse create(FeeCategoryRequest request);
    FeeCategoryResponse update(Long id, FeeCategoryRequest request);
    FeeCategoryResponse getById(Long id);
    Page<FeeCategoryResponse> getAll(Pageable pageable);
    void deactivate(Long id);
    void activate(Long id);
}
