package za.co.readwritekids.service;

import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import za.co.readwritekids.entity.Caregiver;
import za.co.readwritekids.entity.PasswordResetToken;
import za.co.readwritekids.exception.ApiException;
import za.co.readwritekids.repository.CaregiverRepository;
import za.co.readwritekids.repository.PasswordResetTokenRepository;
import za.co.readwritekids.repository.RefreshTokenRepository;
import za.co.readwritekids.security.AuthProperties;

/**
 * Forgotten-password flow: a single-use, time-limited link is emailed. Using it sets the new
 * password and signs the account out everywhere.
 */
@Service
public class PasswordResetService {

    private static final Logger log = LoggerFactory.getLogger(PasswordResetService.class);
    /** Stops someone from using the form to flood an inbox. */
    private static final Duration RESEND_GAP = Duration.ofMinutes(2);

    private final CaregiverRepository caregivers;
    private final PasswordResetTokenRepository tokens;
    private final RefreshTokenRepository refreshTokens;
    private final PasswordEncoder encoder;
    private final EmailService email;
    private final AuthProperties props;
    private final Clock clock;
    private final String webBaseUrl;
    private final SecureRandom random = new SecureRandom();

    public PasswordResetService(CaregiverRepository caregivers, PasswordResetTokenRepository tokens,
                                RefreshTokenRepository refreshTokens, PasswordEncoder encoder, EmailService email,
                                AuthProperties props, Clock clock,
                                @Value("${app.web-base-url}") String webBaseUrl) {
        this.caregivers = caregivers;
        this.tokens = tokens;
        this.refreshTokens = refreshTokens;
        this.encoder = encoder;
        this.email = email;
        this.props = props;
        this.clock = clock;
        this.webBaseUrl = webBaseUrl.endsWith("/") ? webBaseUrl.substring(0, webBaseUrl.length() - 1) : webBaseUrl;
    }

    /**
     * Always looks the same to the caller, whether or not the email has an account, so the form
     * cannot be used to find out who is registered.
     */
    @Transactional
    public void requestReset(String rawEmail) {
        Instant now = clock.instant();
        Caregiver c = caregivers.findByEmail(rawEmail.trim().toLowerCase(Locale.ROOT)).orElse(null);
        if (c == null || c.getStatus() != Caregiver.Status.ACTIVE) {
            return;
        }
        var latest = tokens.findFirstByCaregiverIdOrderByCreatedAtDesc(c.getId());
        if (latest.isPresent() && latest.get().getUsedAt() == null
                && latest.get().getCreatedAt().plus(RESEND_GAP).isAfter(now)) {
            return;
        }
        tokens.invalidateAll(c.getId(), now);

        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        PasswordResetToken t = new PasswordResetToken();
        t.setCaregiverId(c.getId());
        t.setTokenHash(AuthService.hash(raw));
        t.setExpiresAt(now.plus(Duration.ofMinutes(props.resetTokenMinutes())));
        tokens.save(t);

        log.info("Password reset requested caregiver={}", c.getId());
        email.sendPasswordReset(c.getEmail(), webBaseUrl + "/reset-password?token=" + raw, props.resetTokenMinutes());
    }

    /** Sets the new password, ends every session, and clears any login lockout. */
    @Transactional(noRollbackFor = ApiException.class)
    public void reset(String rawToken, String newPassword) {
        Instant now = clock.instant();
        PasswordResetToken t = tokens.findByTokenHash(AuthService.hash(rawToken))
                .orElseThrow(PasswordResetService::invalid);
        if (t.getUsedAt() != null || t.getExpiresAt().isBefore(now)) {
            throw invalid();
        }
        Caregiver c = caregivers.findById(t.getCaregiverId()).orElseThrow(PasswordResetService::invalid);
        c.setPasswordHash(encoder.encode(newPassword));
        c.setFailedLoginCount(0);
        c.setLockedUntil(null);
        // Opening the emailed link proves control of the address.
        if (c.getEmailVerifiedAt() == null) {
            c.setEmailVerifiedAt(now);
        }
        caregivers.save(c);
        tokens.invalidateAll(c.getId(), now);
        refreshTokens.revokeAllForCaregiver(c.getId(), now);
        log.info("Password reset completed caregiver={}", c.getId());
    }

    private static ApiException invalid() {
        return ApiException.badRequest("INVALID_RESET_TOKEN", "This reset link is invalid or has expired");
    }
}
