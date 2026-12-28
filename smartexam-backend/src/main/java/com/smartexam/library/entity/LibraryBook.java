package com.smartexam.library.entity;
import com.smartexam.common.entity.BaseEntity; import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*; import lombok.*; import lombok.experimental.SuperBuilder; import java.math.BigDecimal;
@Entity @Table(name="library_books", uniqueConstraints={@UniqueConstraint(name="uk_library_book_org_isbn",columnNames={"organization_id","isbn"}),@UniqueConstraint(name="uk_library_book_org_accession",columnNames={"organization_id","accession_number"})})
@Getter @Setter @NoArgsConstructor @SuperBuilder
public class LibraryBook extends BaseEntity {
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="organization_id",nullable=false) private Organization organization;
 @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="category_id") private LibraryCategory category;
 @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="author_id") private LibraryAuthor author;
 @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="publisher_id") private LibraryPublisher publisher;
 @Column(nullable=false,length=250) private String title; @Column(length=30) private String isbn;
 @Column(name="accession_number",nullable=false,length=60) private String accessionNumber;
 @Column(length=100) private String edition; @Column(name="publication_year") private Integer publicationYear;
 @Column(length=80) private String shelfLocation; @Column(nullable=false) private Integer totalCopies;
 @Column(nullable=false) private Integer availableCopies;
 @Column(precision=12,scale=2) private BigDecimal price; @Column(length=1000) private String description;
}
