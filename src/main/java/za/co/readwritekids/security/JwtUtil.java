package za.co.readwritekids.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.security.Key;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.stereotype.Component;
import za.co.readwritekids.entity.Caregiver;

/** Creates and verifies short-lived access tokens (HS256). */
@Component
public class JwtUtil {

    private static final Logger log = LoggerFactory.getLogger(JwtUtil.class);
    private static final String ISSUER = "readwrite-kids";
    private static final int MIN_SECRET_CHARS = 32;

    private final Key key;
    private final Clock clock;
    private final AuthProperties auth;

    public JwtUtil(JwtProperties props, AuthProperties auth, Clock clock, Environment env) {
        this.clock = clock;
        this.auth = auth;
        String secret = props.secret();
        if (secret == null || secret.isBlank()) {
            if (!env.acceptsProfiles(Profiles.of("dev", "test"))) {
                throw new IllegalStateException(
                        "JWT_SECRET is required (at least " + MIN_SECRET_CHARS + " characters).");
            }
            byte[] random = new byte[48];
            new SecureRandom().nextBytes(random);
            this.key = Keys.hmacShaKeyFor(random);
            log.warn("JWT_SECRET not set: using a throwaway key. Tokens stop working on restart.");
        } else {
            if (secret.length() < MIN_SECRET_CHARS) {
                throw new IllegalStateException("JWT_SECRET must be at least " + MIN_SECRET_CHARS + " characters.");
            }
            this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        }
    }

    public Duration accessTokenLifetime() {
        return Duration.ofMinutes(auth.accessTokenMinutes());
    }

    public String createAccessToken(Caregiver caregiver) {
        Instant now = clock.instant();
        return Jwts.builder()
                .setSubject(caregiver.getId().toString())
                .setIssuer(ISSUER)
                .setIssuedAt(Date.from(now))
                .setExpiration(Date.from(now.plus(accessTokenLifetime())))
                .claim("role", caregiver.getRole().name())
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    /** Returns the caller if the token is valid and unexpired, otherwise empty. */
    public Optional<AuthenticatedCaregiver> parse(String token) {
        try {
            Claims c = Jwts.parserBuilder()
                    .setSigningKey(key)
                    .requireIssuer(ISSUER)
                    .setClock(() -> Date.from(clock.instant()))
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
            return Optional.of(new AuthenticatedCaregiver(
                    UUID.fromString(c.getSubject()),
                    Caregiver.Role.valueOf(c.get("role", String.class))));
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }
}
