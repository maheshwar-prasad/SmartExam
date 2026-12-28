package com.smartexam.fees.structure.service.impl;

import com.smartexam.academic.entity.AcademicSession;
import com.smartexam.academic.repository.AcademicSessionRepository;
import com.smartexam.classroom.entity.ClassRoom;
import com.smartexam.classroom.repository.ClassRoomRepository;
import com.smartexam.common.exception.ResourceNotFoundException;
import com.smartexam.fees.category.entity.FeeCategory;
import com.smartexam.fees.category.repository.FeeCategoryRepository;
import com.smartexam.fees.structure.dto.FeeStructureRequest;
import com.smartexam.fees.structure.dto.FeeStructureResponse;
import com.smartexam.fees.structure.entity.FeeStructure;
import com.smartexam.fees.structure.enums.LateFeeType;
import com.smartexam.fees.structure.repository.FeeStructureRepository;
import com.smartexam.fees.structure.service.FeeStructureService;
import com.smartexam.organization.entity.Organization;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.section.entity.Section;
import com.smartexam.section.repository.SectionRepository;
import com.smartexam.security.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;


@Service
@Slf4j
@RequiredArgsConstructor
@Transactional
public class FeeStructureServiceImpl implements FeeStructureService {

    private final FeeStructureRepository repository;
    private final FeeCategoryRepository categoryRepository;
    private final AcademicSessionRepository sessionRepository;
    private final ClassRoomRepository classRoomRepository;
    private final SectionRepository sectionRepository;
    private final OrganizationRepository organizationRepository;
    private final CurrentUserService currentUserService;

    @Override
    public FeeStructureResponse create(FeeStructureRequest request) {

        Long orgId = currentUserService.getOrganizationId();
        Organization organization = organizationRepository.findById(orgId)
            .orElseThrow(() -> new ResourceNotFoundException("Organization", orgId));

        AcademicSession session = sessionRepository.findById(request.getAcademicSessionId())
            .orElseThrow(() -> new ResourceNotFoundException("Academic Session", request.getAcademicSessionId()));
        FeeCategory category = categoryRepository.findByIdAndOrganizationId(request.getFeeCategoryId(), orgId)
            .orElseThrow(() -> new ResourceNotFoundException("Fee Category", request.getFeeCategoryId()));
        ClassRoom classRoom = classRoomRepository.findById(request.getClassRoomId())
            .orElseThrow(() -> new ResourceNotFoundException("Class Room", request.getClassRoomId()));

        Section section = request.getSectionId() == null ? null :
            sectionRepository.findById(request.getSectionId())
                .orElseThrow(() -> new ResourceNotFoundException("Section", request.getSectionId()));

        validateOwnership(orgId, session, classRoom, section);
        validateRules(request);

        if (!Boolean.TRUE.equals(category.getActive())) {
            throw new IllegalArgumentException("Selected fee category is inactive.");
        }
        if (repository.existsActiveDuplicate(orgId, session.getId(), category.getId(),
                classRoom.getId(), section == null ? null : section.getId(), null)) {
            throw new IllegalArgumentException(
                "An active fee structure already exists for this session, category and class/section.");
        }
        log.info("========== FEE STRUCTURE DEBUG ==========");
        log.info("Authenticated User: {}", currentUserService.getEmail());
        log.info("Current Organization ID: {}", orgId);
        log.info("Requested Fee Category ID: {}", request.getFeeCategoryId());
        FeeStructure entity = new FeeStructure();
        entity.setOrganization(organization);
        entity.setAcademicSession(session);
        entity.setFeeCategory(category);
        entity.setClassRoom(classRoom);
        entity.setSection(section);
        apply(entity, request);
        entity.setActive(true);

        return toResponse(repository.save(entity));
    }

    @Override
    public FeeStructureResponse update(Long id, FeeStructureRequest request) {
        Long orgId = currentUserService.getOrganizationId();
        FeeStructure entity = findOwned(id, orgId);

        AcademicSession session = sessionRepository.findById(request.getAcademicSessionId())
            .orElseThrow(() -> new ResourceNotFoundException("Academic Session", request.getAcademicSessionId()));
        FeeCategory category = categoryRepository.findByIdAndOrganizationId(request.getFeeCategoryId(), orgId)
            .orElseThrow(() -> new ResourceNotFoundException("Fee Category", request.getFeeCategoryId()));
        ClassRoom classRoom = classRoomRepository.findById(request.getClassRoomId())
            .orElseThrow(() -> new ResourceNotFoundException("Class Room", request.getClassRoomId()));
        Section section = request.getSectionId() == null ? null :
            sectionRepository.findById(request.getSectionId())
                .orElseThrow(() -> new ResourceNotFoundException("Section", request.getSectionId()));

        validateOwnership(orgId, session, classRoom, section);
        validateRules(request);

        if (!Boolean.TRUE.equals(category.getActive())) {
            throw new IllegalArgumentException("Selected fee category is inactive.");
        }
        if (Boolean.TRUE.equals(entity.getActive()) &&
            repository.existsActiveDuplicate(orgId, session.getId(), category.getId(),
                classRoom.getId(), section == null ? null : section.getId(), id)) {
            throw new IllegalArgumentException(
                "An active fee structure already exists for this session, category and class/section.");
        }

        entity.setAcademicSession(session);
        entity.setFeeCategory(category);
        entity.setClassRoom(classRoom);
        entity.setSection(section);
        apply(entity, request);

        return toResponse(repository.save(entity));
    }

    @Override
    @Transactional(readOnly = true)
    public FeeStructureResponse getById(Long id) {
        return toResponse(findOwned(id, currentUserService.getOrganizationId()));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<FeeStructureResponse> getAll(Pageable pageable) {
        return repository.findAllByOrganizationId(currentUserService.getOrganizationId(), pageable)
            .map(this::toResponse);
    }

    @Override
    public void activate(Long id) {
        Long orgId = currentUserService.getOrganizationId();
        FeeStructure entity = findOwned(id, orgId);
        if (repository.existsActiveDuplicate(orgId, entity.getAcademicSession().getId(),
            entity.getFeeCategory().getId(), entity.getClassRoom().getId(),
            entity.getSection() == null ? null : entity.getSection().getId(), id)) {
            throw new IllegalArgumentException("Another active fee structure already exists for this class/section.");
        }
        entity.setActive(true);
        repository.save(entity);
    }

    @Override
    public void deactivate(Long id) {
        FeeStructure entity = findOwned(id, currentUserService.getOrganizationId());
        entity.setActive(false);
        repository.save(entity);
    }

    private FeeStructure findOwned(Long id, Long orgId) {
        return repository.findByIdAndOrganizationId(id, orgId)
            .orElseThrow(() -> new ResourceNotFoundException("Fee Structure", id));
    }

    private void validateOwnership(Long orgId, AcademicSession session, ClassRoom room, Section section) {
        if (!orgId.equals(session.getOrganization().getId())) {
            throw new IllegalArgumentException("Academic session does not belong to your organization.");
        }
        if (!orgId.equals(room.getOrganization().getId())) {
            throw new IllegalArgumentException("Class room does not belong to your organization.");
        }
        if (!session.getId().equals(room.getAcademicSession().getId())) {
            throw new IllegalArgumentException("Class room and fee structure must use the same academic session.");
        }
        if (section != null) {
            if (!orgId.equals(section.getOrganization().getId())) {
                throw new IllegalArgumentException("Section does not belong to your organization.");
            }
            if (!session.getId().equals(section.getAcademicSession().getId()) ||
                !room.getId().equals(section.getClassRoom().getId())) {
                throw new IllegalArgumentException("Section must belong to the selected class and academic session.");
            }
        }
    }

    private void validateRules(FeeStructureRequest request) {
        if (request.getEffectiveFrom() != null && request.getEffectiveTo() != null &&
            request.getEffectiveFrom().isAfter(request.getEffectiveTo())) {
            throw new IllegalArgumentException("Effective-from date must be on or before effective-to date.");
        }
        BigDecimal lateValue = request.getLateFeeValue();
        if (request.getLateFeeType() == LateFeeType.NONE && lateValue.compareTo(BigDecimal.ZERO) != 0) {
            throw new IllegalArgumentException("Late fee value must be zero when late fee type is NONE.");
        }
        if (request.getLateFeeType() != LateFeeType.NONE && lateValue.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Late fee value must be greater than zero.");
        }
        if (request.getLateFeeType() == LateFeeType.PERCENTAGE &&
            lateValue.compareTo(new BigDecimal("100")) > 0) {
            throw new IllegalArgumentException("Late fee percentage cannot exceed 100.");
        }
    }

    private void apply(FeeStructure entity, FeeStructureRequest request) {
        entity.setName(request.getName().trim());
        entity.setFrequency(request.getFrequency());
        entity.setAmount(request.getAmount());
        entity.setDueDay(request.getDueDay());
        entity.setLateFeeType(request.getLateFeeType());
        entity.setLateFeeValue(request.getLateFeeValue());
        entity.setGraceDays(request.getGraceDays());
        entity.setEffectiveFrom(request.getEffectiveFrom());
        entity.setEffectiveTo(request.getEffectiveTo());
        entity.setDescription(request.getDescription());
    }

    private FeeStructureResponse toResponse(FeeStructure e) {
        return new FeeStructureResponse(
            e.getId(), e.getOrganization().getId(),
            e.getAcademicSession().getId(), e.getAcademicSession().getName(),
            e.getFeeCategory().getId(), e.getFeeCategory().getName(), e.getFeeCategory().getCode(),
            e.getClassRoom().getId(), e.getClassRoom().getName(),
            e.getSection() == null ? null : e.getSection().getId(),
            e.getSection() == null ? null : e.getSection().getName(),
            e.getName(), e.getFrequency(), e.getAmount(), e.getDueDay(),
            e.getLateFeeType(), e.getLateFeeValue(), e.getGraceDays(),
            e.getEffectiveFrom(), e.getEffectiveTo(), e.getDescription(),
            e.getActive(), e.getCreatedAt(), e.getUpdatedAt()
        );
    }
}
