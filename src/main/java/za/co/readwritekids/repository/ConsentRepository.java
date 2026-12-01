package za.co.readwritekids.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import za.co.readwritekids.entity.Consent;

@Repository
public interface ConsentRepository extends JpaRepository<Consent, UUID> {

    Optional<Consent> findByCaregiverIdAndTypeAndVersionAndRevokedAtIsNull(
            UUID caregiverId, Consent.Type type, String version);

    List<Consent> findByCaregiverIdOrderByAcceptedAtDesc(UUID caregiverId);

    List<Consent> findByCaregiverIdAndRevokedAtIsNull(UUID caregiverId);
}
