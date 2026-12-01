package za.co.readwritekids.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Clock;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Per-IP fixed-window limit on the credential endpoints, to slow password guessing and
 * account creation abuse. In-memory: with several instances, move this to a shared store
 * or the API gateway.
 */
@Component
public class RateLimitingFilter extends OncePerRequestFilter {

    private static final Set<String> LIMITED = Set.of(
            "/api/auth/register", "/api/auth/login", "/api/auth/refresh", "/api/auth/delete-account",
            "/api/auth/forgot-password", "/api/auth/reset-password", "/api/auth/verify-email",
            "/api/auth/resend-verification", "/api/account/export");

    private static final class Window {
        long minute;
        int count;
    }

    private final ConcurrentHashMap<String, Window> windows = new ConcurrentHashMap<>();
    private final AuthProperties props;
    private final Clock clock;
    private final JsonErrorWriter errors;

    public RateLimitingFilter(AuthProperties props, Clock clock, JsonErrorWriter errors) {
        this.props = props;
        this.clock = clock;
        this.errors = errors;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !"POST".equals(request.getMethod()) || !LIMITED.contains(request.getRequestURI());
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        long minute = clock.millis() / 60_000;
        String key = clientIp(request) + "|" + request.getRequestURI();
        if (windows.size() > 10_000) {
            windows.entrySet().removeIf(e -> e.getValue().minute < minute);
        }
        boolean allowed;
        Window w = windows.computeIfAbsent(key, k -> new Window());
        synchronized (w) {
            if (w.minute != minute) {
                w.minute = minute;
                w.count = 0;
            }
            w.count++;
            allowed = w.count <= props.rateLimitPerMinute();
        }
        if (!allowed) {
            response.setHeader("Retry-After", "60");
            errors.write(response, 429, "RATE_LIMITED", "Too many requests. Please try again in a minute.");
            return;
        }
        chain.doFilter(request, response);
    }

    private String clientIp(HttpServletRequest request) {
        if (props.trustForwardHeaders()) {
            String forwarded = request.getHeader("X-Forwarded-For");
            if (forwarded != null && !forwarded.isBlank()) {
                return forwarded.split(",")[0].trim();
            }
        }
        return request.getRemoteAddr();
    }
}
