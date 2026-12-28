package com.smartexam.fees.category.entity;

import com.smartexam.common.entity.BaseEntity;
import com.smartexam.fees.category.enums.FeeCategoryType;
import com.smartexam.fees.category.enums.FeeFrequency;
import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "fee_categories",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_fee_category_code_org",
        columnNames = {"organization_id", "code"}),
    indexes = {
        @Index(name = "idx_fee_category_org", columnList = "organization_id"),
        @Index(name = "idx_fee_category_type", columnList = "category_type")
    })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class FeeCategory extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 30)
    private String code;

    @Enumerated(EnumType.STRING)
    @Column(name = "category_type", nullable = false, length = 40)
    private FeeCategoryType categoryType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private FeeFrequency frequency;

    @Column(nullable = false)
    private Boolean mandatory;

    @Column(nullable = false)
    private Boolean refundable;

    @Column(name = "tax_applicable", nullable = false)
    private Boolean taxApplicable;

    @Column(length = 500)
    private String description;
}
