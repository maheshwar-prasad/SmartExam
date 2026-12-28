package com.smartexam.staff.leave.service.impl;
import com.smartexam.staff.leave.dto.LeaveTypeRequest;
import com.smartexam.staff.leave.dto.LeaveTypeResponse;
import com.smartexam.staff.leave.dto.LeaveTypeUpdateRequest;
import com.smartexam.staff.leave.entity.LeaveType;
import com.smartexam.staff.leave.mapper.LeaveTypeMapper;
import com.smartexam.staff.leave.repository.LeaveTypeRepository;
import com.smartexam.staff.leave.service.LeaveTypeService;
import com.smartexam.organization.entity.Organization;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.security.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class LeaveTypeServiceImpl implements LeaveTypeService {

    private final LeaveTypeRepository leaveTypeRepository;
    private final LeaveTypeMapper leaveTypeMapper;
    private final OrganizationRepository organizationRepository;
    private final CurrentUserService currentUserService;

    private Long currentOrganizationId() {
        Long organizationId = currentUserService.getOrganizationId();
        if (organizationId == null) {
            throw new IllegalStateException(
                    "Authenticated user is not associated with an organization");
        }
        return organizationId;
    }

    private LeaveType getOrganizationLeaveType(Long id, Long organizationId) {
        return leaveTypeRepository.findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Leave type not found: " + id));
    }

    private void validateRequestedOrganization(Long requestedOrganizationId,
            Long authenticatedOrganizationId) {
        if (requestedOrganizationId != null
                && !authenticatedOrganizationId.equals(requestedOrganizationId)) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "You are not allowed to access another organization's leave types.");
        }
    }


    @Override
    public LeaveTypeResponse create(LeaveTypeRequest request) {

        Long organizationId = currentOrganizationId();
        validateRequestedOrganization(request.organizationId(), organizationId);

        validateDuplicateCode(
                organizationId,
                request.code(),
                null
        );

        Organization organization =
                organizationRepository.findById(organizationId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Organization not found: "
                                                + organizationId
                                )
                        );

        LeaveType entity =
                leaveTypeMapper.toEntity(request);

        entity.setOrganization(organization);

        if (entity.getDaysPerYear() == null) {
            entity.setDaysPerYear(
                    java.math.BigDecimal.ZERO
            );
        }

        if (entity.getCarryForwardAllowed() == null) {
            entity.setCarryForwardAllowed(false);
        }

        if (entity.getRequiresApproval() == null) {
            entity.setRequiresApproval(true);
        }

        if (entity.getActive() == null) {
            entity.setActive(true);
        }

        LeaveType saved =
                leaveTypeRepository.save(entity);

        return leaveTypeMapper.toResponse(saved);
    }


    @Override
    public LeaveTypeResponse update(
            Long id,
            LeaveTypeUpdateRequest request
    ) {

        Long organizationId = currentOrganizationId();
        validateRequestedOrganization(request.organizationId(), organizationId);

        LeaveType entity = getOrganizationLeaveType(id, organizationId);

        validateDuplicateCode(
                organizationId,
                request.code(),
                id
        );

        Organization organization =
                organizationRepository.findById(organizationId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Organization not found: "
                                                + organizationId
                                )
                        );

        leaveTypeMapper.updateEntity(
                request,
                entity
        );

        entity.setOrganization(organization);

        LeaveType updated =
                leaveTypeRepository.save(entity);

        return leaveTypeMapper.toResponse(updated);
    }


    @Override
    @Transactional(readOnly = true)
    public LeaveTypeResponse getById(Long id) {

        Long organizationId = currentOrganizationId();
        LeaveType entity = getOrganizationLeaveType(id, organizationId);

        return leaveTypeMapper.toResponse(entity);
    }


    @Override
    @Transactional(readOnly = true)
    public List<LeaveTypeResponse> getAll() {

        Long organizationId = currentOrganizationId();

        List<LeaveType> entities =
                leaveTypeRepository.findByOrganizationId(organizationId)
                        .stream()
                        .sorted(java.util.Comparator.comparing(
                                LeaveType::getName,
                                java.util.Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)))
                        .toList();

        return leaveTypeMapper.toResponseList(
                entities
        );
    }


    @Override
    @Transactional(readOnly = true)
    public Page<LeaveTypeResponse> getAll(
            int page,
            int size,
            String sortBy,
            String direction
    ) {

        Sort.Direction sortDirection =
                "DESC".equalsIgnoreCase(direction)
                        ? Sort.Direction.DESC
                        : Sort.Direction.ASC;

        Pageable pageable =
                PageRequest.of(
                        page,
                        size,
                        Sort.by(sortDirection, sortBy)
                );

        Long organizationId = currentOrganizationId();

        Page<LeaveType> result =
                leaveTypeRepository.findByOrganizationId(organizationId, pageable);

        return result.map(
                leaveTypeMapper::toResponse
        );
    }


    @Override
    @Transactional(readOnly = true)
    public List<LeaveTypeResponse> getByOrganization(
            Long organizationId
    ) {

        Long authenticatedOrganizationId = currentOrganizationId();
        validateRequestedOrganization(organizationId, authenticatedOrganizationId);

        return leaveTypeMapper.toResponseList(
                leaveTypeRepository.findByOrganizationId(authenticatedOrganizationId)
        );
    }


    @Override
    public LeaveTypeResponse activate(Long id) {

        Long organizationId = currentOrganizationId();
        LeaveType entity = getOrganizationLeaveType(id, organizationId);

        entity.setActive(true);

        return leaveTypeMapper.toResponse(
                leaveTypeRepository.save(entity)
        );
    }


    @Override
    public LeaveTypeResponse deactivate(Long id) {

        Long organizationId = currentOrganizationId();
        LeaveType entity = getOrganizationLeaveType(id, organizationId);

        entity.setActive(false);

        return leaveTypeMapper.toResponse(
                leaveTypeRepository.save(entity)
        );
    }


    @Override
    public void delete(Long id) {

        Long organizationId = currentOrganizationId();
        LeaveType entity = getOrganizationLeaveType(id, organizationId);

        leaveTypeRepository.delete(entity);
    }


    private void validateDuplicateCode(
            Long organizationId,
            String code,
            Long id
    ) {

        if (code == null || code.isBlank()) {
            return;
        }

        String normalizedCode =
                code.trim().toUpperCase();

        if (id == null) {

            if (leaveTypeRepository
                    .existsByOrganizationIdAndCode(
                            organizationId,
                            normalizedCode
                    )) {

                throw new IllegalArgumentException(
                        "Leave type code already exists: "
                                + normalizedCode
                );
            }

        } else {

            if (leaveTypeRepository
                    .existsByOrganizationIdAndCodeAndIdNot(
                            organizationId,
                            normalizedCode,
                            id
                    )) {

                throw new IllegalArgumentException(
                        "Leave type code already exists: "
                                + normalizedCode
                );
            }
        }
    }
}
