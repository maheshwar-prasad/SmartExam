package com.smartexam.library.repository;
import com.smartexam.library.entity.LibraryAuthor; import org.springframework.data.jpa.repository.JpaRepository; import java.util.List; import java.util.Optional;
public interface LibraryAuthorRepository extends JpaRepository<LibraryAuthor,Long> {
 List<LibraryAuthor> findAllByOrganizationIdOrderByNameAsc(Long organizationId);
}
