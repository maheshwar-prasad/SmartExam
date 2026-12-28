package com.smartexam.library.repository;
import com.smartexam.library.entity.LibraryFine; import org.springframework.data.jpa.repository.JpaRepository; import java.util.List; import java.util.Optional;
public interface LibraryFineRepository extends JpaRepository<LibraryFine,Long> {
 List<LibraryFine> findAllByOrganizationIdOrderByCreatedAtDesc(Long organizationId);
}
