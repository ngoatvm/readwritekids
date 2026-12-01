package za.co.readwritekids.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import za.co.readwritekids.dto.AuthResponse;
import za.co.readwritekids.dto.CaregiverResponse;
import za.co.readwritekids.entity.Caregiver;
import za.co.readwritekids.entity.RefreshToken;
import za.co.readwritekids.exception.ApiException;
import za.co.readwritekids.exception.ResourceNotFoundException;
import za.co.readwritekids.repository.CaregiverRepository;
import za.co.readwritekids.repository.RefreshTokenRepository;
import za.co.readwritekids.security.AuthProperties;
import za.co.readwritekids.security.JwtUtil;

/** Caregiver accounts and sessions. */
@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    private static final int MAX_FAILED_LOGINS = 5;
    private static final Duration LOCK_DURATION = Duration.ofMinutes(15);
    private static final String BAD_CREDENTIALS = "Invalid email or password";

    private final CaregiverRepository caregivers;
    private final RefreshTokenRepository refreshTokens;
    private final PasswordEncoder encoder;
    private final JwtUtil jwt;
    private final AuthProperties props;
    private final Clock clock;
    private final EmailVerificationService verification;
    private final SecureRandom random = new SecureRandom();
    /** Compared against when the email is unknown, so timing does not reveal which emails exist. */
    private final String dummyHash;

    public AuthService(CaregiverRepository caregivers, RefreshTokenRepository refreshTokens,
                       PasswordEncoder encoder, JwtUtil jwt, AuthProperties props, Clock clock,
                       EmailVerificationService verification) {
        this.caregivers = caregivers;
        this.refreshTokens = refreshTokens;
        this.encoder = encoder;
        this.jwt = jwt;
        this.props = props;
        this.clock = clock;
        this.verification = verification;
        this.dummyHash = encoder.encode("not-a-real-password");
    }

    @Transactional
    public AuthResponse register(String email, String password, String displayName) {
        String normalized = normalize(email);
        if (caregivers.existsByEmail(normalized)) {
            throw ApiException.conflict("EMAIL_TAKEN", "An account with this email already exists");
        }
        Caregiver c = new Caregiver();
        c.setEmail(normalized);
        c.setPasswordHash(encoder.encode(password));
        c.setDisplayName(displayName == null || displayName.isBlank() ? null : displayName.trim());
        c.setLastLoginAt(clock.instant());
        c = caregivers.save(c);
        log.info("Caregiver registered id={}", c.getId());
        verification.send(c);
        return issueSession(c, UUID.randomUUID());
    }

    @Transactional(noRollbackFor = ApiException.class)
    public AuthResponse login(String email, String password) {
        Instant now = clock.instant();
        Caregiver c = caregivers.findByEmail(normalize(email)).orElse(null);
        if (c == null) {
            encoder.matches(password, dummyHash);
            throw ApiException.unauthorized(BAD_CREDENTIALS);
        }
        if (c.getLockedUntil() != null && c.getLockedUntil().isAfter(now)) {
            throw ApiException.tooManyRequests("Too many failed attempts. Please try again later.");
        }
        if (!encoder.matches(password, c.getPasswordHash())) {
            int failures = c.getFailedLoginCount() + 1;
            if (failures >= MAX_FAILED_LOGINS) {
                c.setLockedUntil(now.plus(LOCK_DURATION));
                c.setFailedLoginCount(0);
                log.warn("Caregiver locked after repeated failures id={}", c.getId());
            } else {
                c.setFailedLoginCount(failures);
            }
            caregivers.save(c);
            throw ApiException.unauthorized(BAD_CREDENTIALS);
        }
        requireActive(c);
        c.setFailedLoginCount(0);
        c.setLockedUntil(null);
        c.setLastLoginAt(now);
        caregivers.save(c);
        return issueSession(c, UUID.randomUUID());
    }

    /**
     * Exchanges a refresh token for a new pair. Tokens are single-use: presenting one that was
     * already rotated is treated as theft and revokes the whole family.
     */
    @Transactional(noRollbackFor = ApiException.class)
    public AuthResponse refresh(String presented) {
        Instant now = clock.instant();
        RefreshToken stored = refreshTokens.findByTokenHash(hash(presented))
                .orElseThrow(() -> ApiException.unauthorized("Invalid refresh token"));
        if (stored.getRevokedAt() != null) {
            refreshTokens.revokeFamily(stored.getFamilyId(), now);
            log.warn("Refresh token reuse detected family={}", stored.getFamilyId());
            throw ApiException.unauthorized("Invalid refresh token");
        }
        if (stored.getExpiresAt().isBefore(now)) {
            throw ApiException.unauthorized("Refresh token expired");
        }
        Caregiver c = caregivers.findById(stored.getCaregiverId())
                .orElseThrow(() -> ApiException.unauthorized("Invalid refresh token"));
        requireActive(c);
        stored.setRevokedAt(now);
        refreshTokens.save(stored);
        return issueSession(c, stored.getFamilyId());
    }

    /** Ends the session the token belongs to. Always succeeds, so it reveals nothing. */
    @Transactional
    public void logout(String presented) {
        refreshTokens.findByTokenHash(hash(presented))
                .ifPresent(t -> refreshTokens.revokeFamily(t.getFamilyId(), clock.instant()));
    }

    @Transactional(readOnly = true)
    public CaregiverResponse me(UUID caregiverId) {
        return CaregiverResponse.from(caregivers.findById(caregiverId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found")));
    }

    /**
     * Deletes the account and, through database cascades, every child, attempt, skill state,
     * consent and token. Requires the password again.
     */
    @Transactional
    public void deleteAccount(UUID caregiverId, String password) {
        Caregiver c = caregivers.findById(caregiverId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        if (!encoder.matches(password, c.getPasswordHash())) {
            throw ApiException.forbidden("WRONG_PASSWORD", "Password is incorrect");
        }
        caregivers.delete(c);
        log.info("Caregiver account deleted id={}", caregiverId);
    }

    private void requireActive(Caregiver c) {
        if (c.getStatus() != Caregiver.Status.ACTIVE) {
            throw ApiException.forbidden("ACCOUNT_SUSPENDED", "This account is suspended");
        }
    }

    private AuthResponse issueSession(Caregiver c, UUID familyId) {
        String raw = newOpaqueToken();
        RefreshToken t = new RefreshToken();
        t.setCaregiverId(c.getId());
        t.setFamilyId(familyId);
        t.setTokenHash(hash(raw));
        t.setExpiresAt(clock.instant().plus(Duration.ofDays(props.refreshTokenDays())));
        refreshTokens.save(t);
        return new AuthResponse(CaregiverResponse.from(c), jwt.createAccessToken(c), raw, "Bearer",
                jwt.accessTokenLifetime().toSeconds());
    }

    private String newOpaqueToken() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    static String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
