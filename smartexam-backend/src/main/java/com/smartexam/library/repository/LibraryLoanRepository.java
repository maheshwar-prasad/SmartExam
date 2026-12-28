package com.smartexam.library.repository;
import com.smartexam.library.entity.LibraryLoan; import org.springframework.data.jpa.repository.JpaRepository; import java.util.List; import java.util.Optional;
public interface LibraryLoanRepository extends JpaRepository<LibraryLoan,Long> {
 Optional<LibraryLoan> findByIdAndOrganizationId(Long id, Long organizationId); List<LibraryLoan> findAllByOrganizationIdOrderByIssueDateDesc(Long organizationId);
}
