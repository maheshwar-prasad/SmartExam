package com.smartexam.transport.repository;

import com.smartexam.transport.entity.TransportStop;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransportStopRepository extends JpaRepository<TransportStop, Long> {
    List<TransportStop> findAllByOrganization_IdOrderByIdDesc(Long organizationId);

    java.util.Optional<TransportStop> findByIdAndOrganization_Id(Long id, Long organizationId);
}
