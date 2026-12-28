package com.smartexam.library.repository;
import com.smartexam.library.entity.LibraryCategory; import org.springframework.data.jpa.repository.JpaRepository; import java.util.List; import java.util.Optional;
public interface LibraryCategoryRepository extends JpaRepository<LibraryCategory,Long> {
 List<LibraryCategory> findAllByOrganizationIdOrderByNameAsc(Long organizationId);
}
