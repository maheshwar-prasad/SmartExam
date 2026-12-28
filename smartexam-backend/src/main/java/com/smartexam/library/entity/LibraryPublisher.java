package com.smartexam.library.entity;
import com.smartexam.common.entity.BaseEntity; import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*; import lombok.*; import lombok.experimental.SuperBuilder;
@Entity @Table(name="library_publishers") @Getter @Setter @NoArgsConstructor @SuperBuilder
public class LibraryPublisher extends BaseEntity {
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="organization_id",nullable=false) private Organization organization;
 @Column(nullable=false,length=150) private String name; @Column(length=150) private String email; @Column(length=30) private String phone; @Column(length=300) private String address;
}
