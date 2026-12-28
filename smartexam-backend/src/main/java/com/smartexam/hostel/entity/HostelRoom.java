package com.smartexam.hostel.entity;

import com.smartexam.common.entity.BaseEntity;
import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;


@Entity
@Table(name = "hostel_rooms")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class HostelRoom extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "hostel_id", nullable = false)
    private Hostel hostel;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "building_id", nullable = false)
    private HostelBuilding building;
    @Column(name = "room_number", nullable = false, length = 30)
    private String roomNumber;
    @Column(name = "floor_number")
    private Integer floorNumber;
    @Column(name = "room_type", length = 30)
    private String roomType;
    @Column(name = "capacity", nullable = false)
    private Integer capacity;
    @Column(name = "monthly_fee", nullable = false, precision = 10, scale = 2)
    private java.math.BigDecimal monthlyFee;
    @Column(nullable = false, length = 20)
    private String status;
    @Column(length = 500)
    private String amenities;
}
