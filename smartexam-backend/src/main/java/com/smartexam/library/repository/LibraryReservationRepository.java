package com.smartexam.library.repository;
import com.smartexam.library.entity.LibraryReservation; import org.springframework.data.jpa.repository.JpaRepository; import java.util.List; import java.util.Optional;
public interface LibraryReservationRepository extends JpaRepository<LibraryReservation,Long> {
 List<LibraryReservation> findAllByOrganizationIdOrderByReservedOnDesc(Long organizationId);
}
