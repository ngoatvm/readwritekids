package za.co.readwritekids.service;

import java.time.Clock;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import za.co.readwritekids.dto.ConsentResponse;
import za.co.readwritekids.dto.ConsentStatusResponse;
import za.co.readwritekids.entity.Consent;
import za.co.readwritekids.exception.ApiException;
import za.co.readwritekids.exception.ResourceNotFoundException;
import za.co.readwritekids.repository.ConsentRepository;

/** Caregiver consent for processing their children's data, versioned against the privacy notice. */
@Service
public class ConsentService {

    private static final Logger log = LoggerFactory.getLogger(ConsentService.class);

    private final ConsentRepository consents;
    private final Clock clock;
    private final String currentVersion;

    public ConsentService(ConsentRepository consents, Clock clock,
                          @Value("${app.consent.current-version}") String currentVersion) {
        this.consents = consents;
        this.clock = clock;
        this.currentVersion = currentVersion;
    }

    @Transactional(readOnly = true)
    public ConsentStatusResponse status(UUID caregiverId) {
        List<ConsentResponse> all = consents.findByCaregiverIdOrderByAcceptedAtDesc(caregiverId).stream()
                .map(ConsentResponse::from).toList();
        return new ConsentStatusResponse(currentVersion, hasCurrentConsent(caregiverId), all);
    }

    /** Records acceptance of the notice now in force. Accepting twice returns the existing record. */
    @Transactional
    public ConsentResponse accept(UUID caregiverId, Consent.Type type, String version) {
        if (!currentVersion.equals(version)) {
            throw ApiException.badRequest("CONSENT_VERSION_MISMATCH",
                    "The privacy notice has changed. Please review the current version.");
        }
        return consents.findByCaregiverIdAndTypeAndVersionAndRevokedAtIsNull(caregiverId, type, version)
                .map(ConsentResponse::from)
                .orElseGet(() -> {
                    Consent c = new Consent();
                    c.setCaregiverId(caregiverId);
                    c.setType(type);
                    c.setVersion(version);
                    c.setAcceptedAt(clock.instant());
                    log.info("Consent accepted caregiver={} type={} version={}", caregiverId, type, version);
                    return ConsentResponse.from(consents.save(c));
                });
    }

    /** Withdraws consent. Creating children and syncing stop until consent is given again. */
    @Transactional
    public ConsentResponse revoke(UUID caregiverId, UUID consentId) {
        Consent c = consents.findById(consentId)
                .filter(x -> x.getCaregiverId().equals(caregiverId))
                .orElseThrow(() -> new ResourceNotFoundException("Consent not found"));
        if (c.getRevokedAt() == null) {
            c.setRevokedAt(clock.instant());
            log.info("Consent revoked caregiver={} type={}", caregiverId, c.getType());
        }
        return ConsentResponse.from(consents.save(c));
    }

    @Transactional(readOnly = true)
    public boolean hasCurrentConsent(UUID caregiverId) {
        return consents.findByCaregiverIdAndTypeAndVersionAndRevokedAtIsNull(
                caregiverId, Consent.Type.CHILD_DATA, currentVersion).isPresent();
    }

    /** Guard used before storing or syncing any child data. */
    @Transactional(readOnly = true)
    public void requireCurrentConsent(UUID caregiverId) {
        if (!hasCurrentConsent(caregiverId)) {
            throw ApiException.forbidden("CONSENT_REQUIRED",
                    "Caregiver consent for the current privacy notice is required");
        }
    }
}
