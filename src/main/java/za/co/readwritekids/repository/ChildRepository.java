package za.co.readwritekids.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import za.co.readwritekids.entity.Child;

@Repository
public interface ChildRepository extends JpaRepository<Child, UUID> {

    List<Child> findByCaregiverIdOrderByCreatedAtAsc(UUID caregiverId);

    /** Ownership-checked lookup: a child is only visible to its own caregiver. */
    Optional<Child> findByIdAndCaregiverId(UUID id, UUID caregiverId);

    long countByCaregiverId(UUID caregiverId);
}
