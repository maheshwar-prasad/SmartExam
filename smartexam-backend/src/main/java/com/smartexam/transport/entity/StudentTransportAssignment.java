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
@Table(name = "student_transport_assignments", uniqueConstraints = @UniqueConstraint(name = "uk_transport_assignment_active_student", columnNames = {"organization_id", "student_id", "academic_year"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class StudentTransportAssignment extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    @JsonIgnore
    private Organization organization;
    @Column(name = "student_id", nullable = false)
    private Long studentId;
    @Column(name = "academic_year", nullable = false, length = 20)
    private String academicYear;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "route_id", nullable = false)
    @JsonIgnore
    private TransportRoute route;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "stop_id", nullable = false)
    @JsonIgnore
    private TransportStop stop;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_id")
    @JsonIgnore
    private TransportVehicle vehicle;
    @Column(name = "pickup_required", nullable = false)
    private Boolean pickupRequired;
    @Column(name = "drop_required", nullable = false)
    private Boolean dropRequired;
    @Column(name = "monthly_fee", nullable = false, precision = 10, scale = 2)
    private java.math.BigDecimal monthlyFee;
    @Column(name = "start_date", nullable = false)
    private java.time.LocalDate startDate;
    @Column(name = "end_date")
    private java.time.LocalDate endDate;
    @Column(name = "status", nullable = false, length = 20)
    private String status;
    @Column(length = 500)
    private String remarks;

    @JsonProperty("organizationId")
    public Long getOrganizationId() {
        return organization.getId();
    }

    @JsonProperty("routeId")
    public Long getRouteId() {
        return route.getId();
    }

    @JsonProperty("stopId")
    public Long getStopId() {
        return stop.getId();
    }

    @JsonProperty("vehicleId")
    public Long getVehicleId() {
        return vehicle == null ? null : vehicle.getId();
    }
}
