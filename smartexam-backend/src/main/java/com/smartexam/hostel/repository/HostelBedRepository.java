package com.smartexam.hostel.repository;

import com.smartexam.hostel.entity.HostelBed;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface HostelBedRepository extends JpaRepository<HostelBed, Long> {
    List<HostelBed> findAllByOrganization_IdOrderByIdDesc(Long organizationId);

    Optional<HostelBed> findByIdAndOrganization_Id(Long id, Long organizationId);

    @Query(value = "SELECT * FROM hostel_beds WHERE id=:id AND organization_id=:orgId FOR UPDATE", nativeQuery = true)
    Optional<HostelBed> lockByIdAndOrganization(@Param("id") Long id, @Param("orgId") Long organizationId);
}
