package com.smartexam.hostel.repository;

import com.smartexam.hostel.entity.HostelBuilding;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface HostelBuildingRepository extends JpaRepository<HostelBuilding, Long> {
    List<HostelBuilding> findAllByOrganization_IdOrderByIdDesc(Long organizationId);

    Optional<HostelBuilding> findByIdAndOrganization_Id(Long id, Long organizationId);
}
