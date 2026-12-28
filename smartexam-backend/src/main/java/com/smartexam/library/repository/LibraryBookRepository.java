package com.smartexam.library.repository;
import com.smartexam.library.entity.LibraryBook;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
public interface LibraryBookRepository extends JpaRepository<LibraryBook,Long> {
 Optional<LibraryBook> findByIdAndOrganizationId(Long id, Long organizationId);
 List<LibraryBook> findAllByOrganizationIdOrderByTitleAsc(Long organizationId);
 @Query(value="SELECT * FROM library_books WHERE id = :id AND organization_id = :organizationId FOR UPDATE",nativeQuery=true)
 Optional<LibraryBook> findLockedByIdAndOrganizationId(@Param("id") Long id,@Param("organizationId") Long organizationId);
}
