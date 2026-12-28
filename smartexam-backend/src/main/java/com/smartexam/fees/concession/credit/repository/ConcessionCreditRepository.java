package com.smartexam.fees.concession.credit.repository;

import com.smartexam.fees.concession.credit.entity.ConcessionCredit;
import com.smartexam.fees.concession.credit.entity.ConcessionCreditStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;

public interface ConcessionCreditRepository extends JpaRepository<ConcessionCredit, Long> {

    boolean existsByConcessionIdAndDueId(Long concessionId, Long dueId);

    List<ConcessionCredit> findAllByOrganizationIdAndDueAssignmentEnrollmentIdOrderByCreatedAtDesc(
            Long organizationId, Long enrollmentId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from ConcessionCredit c where c.id = :id and c.organization.id = :orgId")
    Optional<ConcessionCredit> findOwnedForUpdate(
            @Param("id") Long id, @Param("orgId") Long organizationId);

    List<ConcessionCredit> findAllByOrganizationIdAndStatus(
            Long organizationId, ConcessionCreditStatus status);
}
