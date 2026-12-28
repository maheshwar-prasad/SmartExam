package com.smartexam.library.entity;
import com.smartexam.common.entity.BaseEntity; import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*; import lombok.*; import lombok.experimental.SuperBuilder; import java.time.LocalDate;
@Entity @Table(name="library_reservations") @Getter @Setter @NoArgsConstructor @SuperBuilder
public class LibraryReservation extends BaseEntity {
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="organization_id",nullable=false) private Organization organization;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="book_id",nullable=false) private LibraryBook book;
 @Enumerated(EnumType.STRING) @Column(name="member_type",nullable=false,length=20) private LibraryLoan.MemberType memberType;
 @Column(name="member_id",nullable=false) private Long memberId; @Column(name="member_name",nullable=false,length=180) private String memberName;
 @Column(name="reserved_on",nullable=false) private LocalDate reservedOn; @Column(name="expires_on") private LocalDate expiresOn;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private ReservationStatus status;
 public enum ReservationStatus { WAITING, READY, FULFILLED, CANCELLED, EXPIRED }
}
