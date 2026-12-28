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
@Table(name = "transport_stops")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class TransportStop extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    @JsonIgnore
    private Organization organization;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "route_id", nullable = false)
    @JsonIgnore
    private TransportRoute route;
    @Column(nullable = false, length = 120)
    private String name;
    @Column(length = 300)
    private String address;
    @Column(precision = 10, scale = 7)
    private java.math.BigDecimal latitude;
    @Column(precision = 10, scale = 7)
    private java.math.BigDecimal longitude;
    @Column(name = "pickup_time")
    private java.time.LocalTime pickupTime;
    @Column(name = "drop_time")
    private java.time.LocalTime dropTime;
    @Column(name = "sequence_no", nullable = false)
    private Integer sequenceNo;
    @Column(name = "monthly_fee", precision = 10, scale = 2)
    private java.math.BigDecimal monthlyFee;

    @JsonProperty("organizationId")
    public Long getOrganizationId() {
        return organization.getId();
    }

    @JsonProperty("routeId")
    public Long getRouteId() {
        return route.getId();
    }
}
