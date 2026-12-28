package com.smartexam.fees.category.repository;

import com.smartexam.fees.category.entity.FeeCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FeeCategoryRepository extends JpaRepository<FeeCategory, Long> {

    Page<FeeCategory> findAllByOrganizationId(Long organizationId, Pageable pageable);

    Page<FeeCategory> findAllByOrganizationIdAndActiveTrue(Long organizationId, Pageable pageable);

    Optional<FeeCategory> findByIdAndOrganizationId(Long id, Long organizationId);

    boolean existsByOrganizationIdAndCodeIgnoreCase(Long organizationId, String code);

    boolean existsByOrganizationIdAndCodeIgnoreCaseAndIdNot(
        Long organizationId, String code, Long id
    );
}
