package za.co.readwritekids.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Used when SMTP is not configured. In dev and test it prints the reset link so the flow can be
 * tried without email. Anywhere else it never logs the link, because a link is a credential.
 */
public class LoggingEmailService implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(LoggingEmailService.class);

    private final boolean showLinks;

    public LoggingEmailService(boolean showLinks) {
        this.showLinks = showLinks;
    }

    @Override
    public void sendPasswordReset(String to, String resetLink, int validMinutes) {
        if (showLinks) {
            log.info("DEV EMAIL (SMTP not configured). Password reset link for {}: {}", to, resetLink);
        } else {
            log.warn("Password reset requested but SMTP is not configured (set MAIL_HOST). No email sent.");
        }
    }

    @Override
    public void sendEmailVerification(String to, String verifyLink, int validHours) {
        if (showLinks) {
            log.info("DEV EMAIL (SMTP not configured). Email verification link for {}: {}", to, verifyLink);
        } else {
            log.warn("Email verification requested but SMTP is not configured (set MAIL_HOST). No email sent.");
        }
    }
}
