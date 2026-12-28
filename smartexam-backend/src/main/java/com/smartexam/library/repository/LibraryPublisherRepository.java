package com.smartexam.library.repository;
import com.smartexam.library.entity.LibraryPublisher; import org.springframework.data.jpa.repository.JpaRepository; import java.util.List; import java.util.Optional;
public interface LibraryPublisherRepository extends JpaRepository<LibraryPublisher,Long> {
 List<LibraryPublisher> findAllByOrganizationIdOrderByNameAsc(Long organizationId);
}
