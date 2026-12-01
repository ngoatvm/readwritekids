package za.co.readwritekids.service;

import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import za.co.readwritekids.entity.Caregiver;
import za.co.readwritekids.entity.EmailVerificationToken;
import za.co.readwritekids.exception.ApiException;
import za.co.readwritekids.exception.ResourceNotFoundException;
import za.co.readwritekids.repository.CaregiverRepository;
import za.co.readwritekids.repository.EmailVerificationTokenRepository;
import za.co.readwritekids.security.AuthProperties;

/**
 * Confirms that a caregiver controls their email address, so a mistyped address cannot lock a
 * family out of password reset. Verification never blocks learning.
 */
@Service
public class EmailVerificationService {

    private static final Logger log = LoggerFactory.getLogger(EmailVerificationService.class);
    private static final Duration RESEND_GAP = Duration.ofMinutes(2);

    private final CaregiverRepository caregivers;
    private final EmailVerificationTokenRepository tokens;
    private final EmailService email;
    private final AuthProperties props;
    private final Clock clock;
    private final String webBaseUrl;
    private final SecureRandom random = new SecureRandom();

    public EmailVerificationService(CaregiverRepository caregivers, EmailVerificationTokenRepository tokens,
                                    EmailService email, AuthProperties props, Clock clock,
                                    @Value("${app.web-base-url}") String webBaseUrl) {
        this.caregivers = caregivers;
        this.tokens = tokens;
        this.email = email;
        this.props = props;
        this.clock = clock;
        this.webBaseUrl = webBaseUrl.endsWith("/") ? webBaseUrl.substring(0, webBaseUrl.length() - 1) : webBaseUrl;
    }

    /** Sends a link unless the email is already verified or one was sent in the last two minutes. */
    @Transactional
    public void send(Caregiver c) {
        if (c.getEmailVerifiedAt() != null) {
            return;
        }
        Instant now = clock.instant();
        var latest = tokens.findFirstByCaregiverIdOrderByCreatedAtDesc(c.getId());
        if (latest.isPresent() && latest.get().getUsedAt() == null
                && latest.get().getCreatedAt().plus(RESEND_GAP).isAfter(now)) {
            return;
        }
        tokens.invalidateAll(c.getId(), now);
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        EmailVerificationToken t = new EmailVerificationToken();
        t.setCaregiverId(c.getId());
        t.setTokenHash(AuthService.hash(raw));
        t.setExpiresAt(now.plus(Duration.ofHours(props.verificationTokenHours())));
        tokens.save(t);
        log.info("Email verification sent caregiver={}", c.getId());
        email.sendEmailVerification(c.getEmail(), webBaseUrl + "/verify-email?token=" + raw,
                props.verificationTokenHours());
    }

    /** For the signed-in caregiver's "send it again" button. */
    @Transactional
    public void resend(UUID caregiverId) {
        Caregiver c = caregivers.findById(caregiverId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        send(c);
    }

    /** Works without signing in, because the link is opened from an email on any device. */
    @Transactional(noRollbackFor = ApiException.class)
    public void verify(String rawToken) {
        Instant now = clock.instant();
        EmailVerificationToken t = tokens.findByTokenHash(AuthService.hash(rawToken))
                .orElseThrow(EmailVerificationService::invalid);
        if (t.getUsedAt() != null || t.getExpiresAt().isBefore(now)) {
            throw invalid();
        }
        Caregiver c = caregivers.findById(t.getCaregiverId()).orElseThrow(EmailVerificationService::invalid);
        if (c.getEmailVerifiedAt() == null) {
            c.setEmailVerifiedAt(now);
            caregivers.save(c);
        }
        tokens.invalidateAll(c.getId(), now);
        log.info("Email verified caregiver={}", c.getId());
    }

    private static ApiException invalid() {
        return ApiException.badRequest("INVALID_VERIFICATION_TOKEN", "This link is invalid or has expired");
    }
}
