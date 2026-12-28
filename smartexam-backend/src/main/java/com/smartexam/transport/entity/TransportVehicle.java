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
@Table(name = "transport_vehicles", uniqueConstraints = @UniqueConstraint(name = "uk_transport_vehicle_org_number", columnNames = {"organization_id", "registration_number"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class TransportVehicle extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    @JsonIgnore
    private Organization organization;
    @Column(name = "registration_number", nullable = false, length = 30)
    private String registrationNumber;
    @Column(name = "vehicle_type", nullable = false, length = 30)
    private String vehicleType;
    @Column(name = "make_model", length = 120)
    private String makeModel;
    @Column(name = "capacity", nullable = false)
    private Integer capacity;
    @Column(name = "status", nullable = false, length = 20)
    private String status;
    @Column(name = "insurance_expiry")
    private java.time.LocalDate insuranceExpiry;
    @Column(name = "fitness_expiry")
    private java.time.LocalDate fitnessExpiry;
    @Column(name = "permit_expiry")
    private java.time.LocalDate permitExpiry;
    @Column(name = "pollution_expiry")
    private java.time.LocalDate pollutionExpiry;
    @Column(name = "last_service_date")
    private java.time.LocalDate lastServiceDate;
    @Column(name = "next_service_date")
    private java.time.LocalDate nextServiceDate;
    @Column(length = 500)
    private String notes;

    @JsonProperty("organizationId")
    public Long getOrganizationId() {
        return organization.getId();
    }
}
