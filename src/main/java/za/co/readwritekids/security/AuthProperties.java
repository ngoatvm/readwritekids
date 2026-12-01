package za.co.readwritekids.security;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

@ConfigurationProperties(prefix = "app.auth")
public record AuthProperties(
        @DefaultValue("15") int accessTokenMinutes,
        @DefaultValue("30") int refreshTokenDays,
        @DefaultValue("20") int rateLimitPerMinute,
        @DefaultValue("false") boolean trustForwardHeaders,
        @DefaultValue("60") int resetTokenMinutes,
        @DefaultValue("48") int verificationTokenHours) {}
