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
@Table(name = "hostel_buildings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class HostelBuilding extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "hostel_id", nullable = false)
    private Hostel hostel;
    @Column(name = "building_name", nullable = false, length = 120)
    private String buildingName;
    @Column(name = "building_code", length = 30)
    private String buildingCode;
    @Column(name = "floor_count")
    private Integer floorCount;
    @Column(length = 500)
    private String description;
    @Column(nullable = false, length = 20)
    private String status;
}
