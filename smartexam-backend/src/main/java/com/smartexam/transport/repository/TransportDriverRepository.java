package com.smartexam.transport.repository;

import com.smartexam.transport.entity.TransportDriver;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransportDriverRepository extends JpaRepository<TransportDriver, Long> {
    List<TransportDriver> findAllByOrganization_IdOrderByIdDesc(Long organizationId);

    java.util.Optional<TransportDriver> findByIdAndOrganization_Id(Long id, Long organizationId);
}
