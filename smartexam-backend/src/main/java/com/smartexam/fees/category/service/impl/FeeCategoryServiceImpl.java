package com.smartexam.fees.category.service.impl;

import com.smartexam.common.exception.ResourceNotFoundException;
import com.smartexam.fees.category.dto.FeeCategoryRequest;
import com.smartexam.fees.category.dto.FeeCategoryResponse;
import com.smartexam.fees.category.entity.FeeCategory;
import com.smartexam.fees.category.repository.FeeCategoryRepository;
import com.smartexam.fees.category.service.FeeCategoryService;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.security.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional
public class FeeCategoryServiceImpl implements FeeCategoryService {

    private final FeeCategoryRepository repository;
    private final OrganizationRepository organizationRepository;
    private final CurrentUserService currentUserService;

    @Override
    public FeeCategoryResponse create(FeeCategoryRequest request) {
        Long organizationId = currentUserService.getOrganizationId();
        String code = normalizeCode(request.getCode());

        if (repository.existsByOrganizationIdAndCodeIgnoreCase(organizationId, code)) {
            throw new IllegalArgumentException("Fee category code already exists: " + code);
        }

        var organization = organizationRepository.findById(organizationId)
            .orElseThrow(() -> new ResourceNotFoundException("Organization", organizationId));

        FeeCategory category = new FeeCategory();
        category.setOrganization(organization);
        apply(category, request, code);
        category.setActive(true);
        return toResponse(repository.save(category));
    }

    @Override
    public FeeCategoryResponse update(Long id, FeeCategoryRequest request) {
        Long organizationId = currentUserService.getOrganizationId();
        FeeCategory category = findOwned(id, organizationId);
        String code = normalizeCode(request.getCode());

        if (repository.existsByOrganizationIdAndCodeIgnoreCaseAndIdNot(
                organizationId, code, id)) {
            throw new IllegalArgumentException("Fee category code already exists: " + code);
        }

        apply(category, request, code);
        return toResponse(repository.save(category));
    }

    @Override
    @Transactional(readOnly = true)
    public FeeCategoryResponse getById(Long id) {
        return toResponse(findOwned(id, currentUserService.getOrganizationId()));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<FeeCategoryResponse> getAll(Pageable pageable) {
        return repository.findAllByOrganizationId(
            currentUserService.getOrganizationId(), pageable
        ).map(this::toResponse);
    }

    @Override
    public void deactivate(Long id) {
        FeeCategory category = findOwned(id, currentUserService.getOrganizationId());
        category.setActive(false);
        repository.save(category);
    }

    @Override
    public void activate(Long id) {
        FeeCategory category = findOwned(id, currentUserService.getOrganizationId());
        category.setActive(true);
        repository.save(category);
    }

    private FeeCategory findOwned(Long id, Long organizationId) {
        return repository.findByIdAndOrganizationId(id, organizationId)
            .orElseThrow(() -> new ResourceNotFoundException("Fee category", id));
    }

    private void apply(FeeCategory entity, FeeCategoryRequest request, String code) {
        entity.setName(request.getName().trim());
        entity.setCode(code);
        entity.setCategoryType(request.getCategoryType());
        entity.setFrequency(request.getFrequency());
        entity.setMandatory(request.getMandatory());
        entity.setRefundable(request.getRefundable());
        entity.setTaxApplicable(request.getTaxApplicable());
        entity.setDescription(request.getDescription());
    }

    private String normalizeCode(String code) {
        return code.trim().toUpperCase(Locale.ROOT);
    }

    private FeeCategoryResponse toResponse(FeeCategory c) {
        return new FeeCategoryResponse(
            c.getId(), c.getOrganization().getId(), c.getName(), c.getCode(),
            c.getCategoryType(), c.getFrequency(), c.getMandatory(),
            c.getRefundable(), c.getTaxApplicable(), c.getDescription(),
            c.getActive(), c.getCreatedAt(), c.getUpdatedAt()
        );
    }
}
