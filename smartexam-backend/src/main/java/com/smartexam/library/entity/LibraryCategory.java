package com.smartexam.library.entity;
import com.smartexam.common.entity.BaseEntity;
import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;
@Entity @Table(name="library_categories", uniqueConstraints=@UniqueConstraint(name="uk_library_category_org_code",columnNames={"organization_id","code"}))
@Getter @Setter @NoArgsConstructor @SuperBuilder
public class LibraryCategory extends BaseEntity {
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="organization_id",nullable=false) private Organization organization;
 @Column(nullable=false,length=100) private String name;
 @Column(nullable=false,length=30) private String code;
 @Column(length=500) private String description;
}
