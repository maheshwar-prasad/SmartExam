
package com.smartexam.fees.collection.repository;

import com.smartexam.fees.collection.entity.FeePayment;
import com.smartexam.fees.collection.entity.FeePaymentMethod;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Optional;

public interface FeePaymentRepository extends JpaRepository<FeePayment, Long> {

    Optional<FeePayment> findByIdAndOrganizationId(
            Long id, Long organizationId);

    @Query(value = """
    SELECT fp.*
    FROM fee_payments fp
    WHERE fp.id = :paymentId
      AND fp.organization_id = :organizationId
    FOR UPDATE
    """, nativeQuery = true)
    Optional<FeePayment> findByIdAndOrganizationIdForUpdate(
            @Param("paymentId") Long paymentId,
            @Param("organizationId") Long organizationId
    );
    @Query(
            value = """
            SELECT DISTINCT p
            FROM FeePayment p
            LEFT JOIN p.allocations a
            LEFT JOIN a.due d
            LEFT JOIN d.assignment sa
            LEFT JOIN sa.enrollment e
            LEFT JOIN e.student s
            WHERE p.organization.id = :organizationId
              AND (
                :search IS NULL
                OR LOWER(p.receiptNumber)
                    LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(CONCAT(
                    COALESCE(s.firstName, ''), ' ',
                    COALESCE(s.lastName, '')
                )) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(COALESCE(e.rollNo, ''))
                    LIKE LOWER(CONCAT('%', :search, '%'))
              )
              AND (:fromDate IS NULL OR p.paidAt >= :fromDate)
              AND (:toDate IS NULL OR p.paidAt <= :toDate)
              AND (:method IS NULL OR p.paymentMethod = :method)
            ORDER BY p.paidAt DESC, p.id DESC
            """,
            countQuery = """
            SELECT COUNT(DISTINCT p.id)
            FROM FeePayment p
            LEFT JOIN p.allocations a
            LEFT JOIN a.due d
            LEFT JOIN d.assignment sa
            LEFT JOIN sa.enrollment e
            LEFT JOIN e.student s
            WHERE p.organization.id = :organizationId
              AND (
                :search IS NULL
                OR LOWER(p.receiptNumber)
                    LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(CONCAT(
                    COALESCE(s.firstName, ''), ' ',
                    COALESCE(s.lastName, '')
                )) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(COALESCE(e.rollNo, ''))
                    LIKE LOWER(CONCAT('%', :search, '%'))
              )
              AND (:fromDate IS NULL OR p.paidAt >= :fromDate)
              AND (:toDate IS NULL OR p.paidAt <= :toDate)
              AND (:method IS NULL OR p.paymentMethod = :method)
            """
    )
    Page<FeePayment> findPaymentHistory(
            @Param("organizationId") Long organizationId,
            @Param("search") String search,
            @Param("fromDate") LocalDateTime fromDate,
            @Param("toDate") LocalDateTime toDate,
            @Param("method") FeePaymentMethod method,
            Pageable pageable
    );
}
