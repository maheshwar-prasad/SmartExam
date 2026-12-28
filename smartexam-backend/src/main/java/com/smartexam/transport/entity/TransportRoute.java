package com.smartexam.transport.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.smartexam.common.entity.BaseEntity;
import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "transport_routes", uniqueConstraints = @UniqueConstraint(name = "uk_transport_route_org_code", columnNames = {"organization_id", "route_code"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class TransportRoute extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    @JsonIgnore
    private Organization organization;
    @Column(name = "route_code", nullable = false, length = 30)
    private String routeCode;
    @Column(nullable = false, length = 120)
    private String name;
    @Column(length = 200)
    private String startPoint;
    @Column(length = 200)
    private String endPoint;
    @Column(name = "estimated_minutes")
    private Integer estimatedMinutes;
    @Column(name = "distance_km", precision = 8, scale = 2)
    private java.math.BigDecimal distanceKm;
    @Column(name = "morning_departure")
    private java.time.LocalTime morningDeparture;
    @Column(name = "afternoon_departure")
    private java.time.LocalTime afternoonDeparture;
    @Column(name = "status", nullable = false, length = 20)
    private String status;
    @Column(length = 500)
    private String notes;

    @JsonProperty("organizationId")
    public Long getOrganizationId() {
        return organization.getId();
    }
}
