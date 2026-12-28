package com.smartexam.fees.structure.service;

import com.smartexam.fees.structure.dto.FeeStructureRequest;
import com.smartexam.fees.structure.dto.FeeStructureResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface FeeStructureService {
    FeeStructureResponse create(FeeStructureRequest request);
    FeeStructureResponse update(Long id, FeeStructureRequest request);
    FeeStructureResponse getById(Long id);
    Page<FeeStructureResponse> getAll(Pageable pageable);
    void activate(Long id);
    void deactivate(Long id);
}
