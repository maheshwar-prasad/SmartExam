package com.smartexam.hostel.repository;

import com.smartexam.hostel.entity.HostelFee;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface HostelFeeRepository extends JpaRepository<HostelFee, Long> {
    List<HostelFee> findAllByOrganization_IdOrderByIdDesc(Long organizationId);

    Optional<HostelFee> findByIdAndOrganization_Id(Long id, Long organizationId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select f from HostelFee f where f.id = :id and f.organization.id = :organizationId")
    Optional<HostelFee> findByIdAndOrganization_IdForUpdate(
            @Param("id") Long id,
            @Param("organizationId") Long organizationId
    );
}
