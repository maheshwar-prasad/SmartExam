package com.smartexam.transport.repository;

import com.smartexam.transport.entity.TransportRoute;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransportRouteRepository extends JpaRepository<TransportRoute, Long> {
    List<TransportRoute> findAllByOrganization_IdOrderByIdDesc(Long organizationId);

    java.util.Optional<TransportRoute> findByIdAndOrganization_Id(Long id, Long organizationId);
}
