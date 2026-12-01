package za.co.readwritekids.repository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import za.co.readwritekids.entity.EmailVerificationToken;

@Repository
public interface EmailVerificationTokenRepository extends JpaRepository<EmailVerificationToken, UUID> {

    Optional<EmailVerificationToken> findByTokenHash(String tokenHash);

    Optional<EmailVerificationToken> findFirstByCaregiverIdOrderByCreatedAtDesc(UUID caregiverId);

    /** Makes every unused link for this caregiver stop working. */
    @Modifying
    @Query("update EmailVerificationToken t set t.usedAt = :now where t.caregiverId = :caregiverId and t.usedAt is null")
    int invalidateAll(@Param("caregiverId") UUID caregiverId, @Param("now") Instant now);
}
