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
@Table(name = "transport_drivers", uniqueConstraints = @UniqueConstraint(name = "uk_transport_driver_org_code", columnNames = {"organization_id", "driver_code"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class TransportDriver extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    @JsonIgnore
    private Organization organization;
    @Column(name = "driver_code", nullable = false, length = 30)
    private String driverCode;
    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;
    @Column(length = 20)
    private String mobile;
    @Column(length = 150)
    private String email;
    @Column(name = "license_number", nullable = false, length = 60)
    private String licenseNumber;
    @Column(name = "license_type", length = 40)
    private String licenseType;
    @Column(name = "license_expiry")
    private java.time.LocalDate licenseExpiry;
    @Column(name = "joining_date")
    private java.time.LocalDate joiningDate;
    @Column(name = "emergency_contact", length = 20)
    private String emergencyContact;
    @Column(name = "police_verification_expiry")
    private java.time.LocalDate policeVerificationExpiry;
    @Column(name = "status", nullable = false, length = 20)
    private String status;

    @JsonProperty("organizationId")
    public Long getOrganizationId() {
        return organization.getId();
    }
}
