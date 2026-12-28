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
@Table(name = "hostel_allocations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class HostelAllocation extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;
    @Column(name = "student_id", nullable = false)
    private Long studentId;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "hostel_id", nullable = false)
    private Hostel hostel;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "building_id", nullable = false)
    private HostelBuilding building;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "room_id", nullable = false)
    private HostelRoom room;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "bed_id", nullable = false)
    private HostelBed bed;
    @Column(name = "academic_year", nullable = false, length = 20)
    private String academicYear;
    @Column(name = "check_in_date", nullable = false)
    private java.time.LocalDate checkInDate;
    @Column(name = "expected_check_out")
    private java.time.LocalDate expectedCheckOut;
    @Column(name = "actual_check_out")
    private java.time.LocalDate actualCheckOut;
    @Column(name = "monthly_fee", nullable = false, precision = 10, scale = 2)
    private java.math.BigDecimal monthlyFee;
    @Column(nullable = false, length = 20)
    private String status;
    @Column(length = 500)
    private String remarks;
}
