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
@Table(name = "hostels")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class Hostel extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;
    @Column(nullable = false, length = 120)
    private String name;
    @Column(name = "hostel_code", nullable = false, length = 30)
    private String hostelCode;
    @Column(name = "hostel_type", length = 20)
    private String hostelType;
    @Column(length = 20)
    private String gender;
    @Column(length = 300)
    private String address;
    @Column(length = 30)
    private String contactNumber;
    @Column(length = 120)
    private String wardenName;
    @Column(length = 30)
    private String wardenContact;
    @Column(nullable = false, length = 20)
    private String status;
    @Column(length = 500)
    private String notes;
}
