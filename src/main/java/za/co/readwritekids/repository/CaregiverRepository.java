package za.co.readwritekids.repository;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import za.co.readwritekids.entity.Caregiver;

@Repository
public interface CaregiverRepository extends JpaRepository<Caregiver, UUID> {
    Optional<Caregiver> findByEmail(String email);

    boolean existsByEmail(String email);
}
