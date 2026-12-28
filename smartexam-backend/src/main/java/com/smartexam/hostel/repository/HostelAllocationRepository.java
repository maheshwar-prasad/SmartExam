package com.smartexam.hostel.repository;

import com.smartexam.hostel.entity.HostelAllocation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface HostelAllocationRepository extends JpaRepository<HostelAllocation, Long> {
    List<HostelAllocation> findAllByOrganization_IdOrderByIdDesc(Long organizationId);

    Optional<HostelAllocation> findByIdAndOrganization_Id(Long id, Long organizationId);
}
