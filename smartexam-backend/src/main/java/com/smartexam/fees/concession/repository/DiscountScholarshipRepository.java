package com.smartexam.fees.concession.repository;

import com.smartexam.fees.concession.entity.ConcessionStatus;
import com.smartexam.fees.concession.entity.DiscountScholarship;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DiscountScholarshipRepository extends JpaRepository<DiscountScholarship, Long> {
    List<DiscountScholarship> findAllByOrganizationIdOrderByCreatedAtDesc(Long organizationId);
    Optional<DiscountScholarship> findByIdAndOrganizationId(Long id, Long organizationId);
    List<DiscountScholarship>
    findAllByOrganizationIdAndEnrollmentIdAndStatus(
            Long organizationId,
            Long enrollmentId,
            ConcessionStatus status
    );
}
