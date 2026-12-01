package za.co.readwritekids.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;

/** Plain-text email over SMTP. Failures are logged, never shown to the caller. */
public class SmtpEmailService implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(SmtpEmailService.class);

    private final JavaMailSender sender;
    private final String from;

    public SmtpEmailService(JavaMailSender sender, String from) {
        this.sender = sender;
        this.from = from;
    }

    @Override
    @Async
    public void sendPasswordReset(String to, String resetLink, int validMinutes) {
        SimpleMailMessage m = new SimpleMailMessage();
        m.setFrom(from);
        m.setTo(to);
        m.setSubject("Reset your ReadWrite Kids password");
        m.setText("""
                Hello,

                Someone asked to reset the password for your ReadWrite Kids account.

                To choose a new password, open this link within %d minutes:
                %s

                If you did not ask for this, you can ignore this email. Your password has not changed.

                ReadWrite Kids
                """.formatted(validMinutes, resetLink));
        try {
            sender.send(m);
            log.info("Password reset email sent");
        } catch (Exception e) {
            log.error("Could not send password reset email: {}", e.getClass().getSimpleName());
        }
    }

    @Override
    @Async
    public void sendEmailVerification(String to, String verifyLink, int validHours) {
        SimpleMailMessage m = new SimpleMailMessage();
        m.setFrom(from);
        m.setTo(to);
        m.setSubject("Confirm your ReadWrite Kids email");
        m.setText("""
                Hello,
                Please confirm this email address for your ReadWrite Kids account. Confirming means you can
                get back in if you ever forget your password.
                Open this link within %d hours:
                %s
                If you did not create an account, you can ignore this email.
                ReadWrite Kids
                """.formatted(validHours, verifyLink));
        try {
            sender.send(m);
            log.info("Verification email sent");
        } catch (Exception e) {
            log.error("Could not send verification email: {}", e.getClass().getSimpleName());
        }
    }
}
