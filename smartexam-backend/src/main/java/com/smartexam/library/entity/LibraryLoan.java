package com.smartexam.library.entity;
import com.smartexam.common.entity.BaseEntity; import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*; import lombok.*; import lombok.experimental.SuperBuilder; import java.time.LocalDate;
@Entity @Table(name="library_loans",indexes=@Index(name="idx_library_loan_member_status",columnList="organization_id,member_type,member_id,status"))
@Getter @Setter @NoArgsConstructor @SuperBuilder
public class LibraryLoan extends BaseEntity {
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="organization_id",nullable=false) private Organization organization;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="book_id",nullable=false) private LibraryBook book;
 @Enumerated(EnumType.STRING) @Column(name="member_type",nullable=false,length=20) private MemberType memberType;
 @Column(name="member_id",nullable=false) private Long memberId;
 @Column(name="member_name",nullable=false,length=180) private String memberName;
 @Column(name="issue_date",nullable=false) private LocalDate issueDate;
 @Column(name="due_date",nullable=false) private LocalDate dueDate;
 @Column(name="return_date") private LocalDate returnDate;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private LoanStatus status;
 public enum MemberType { STUDENT, STAFF }
 public enum LoanStatus { ISSUED, RETURNED, LOST }
}
