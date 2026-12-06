package za.co.readwritekids.service;

import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import za.co.readwritekids.util.EmailTemplate;

/**
 * Branded HTML email over SMTP, with a plain-text version in the same message for clients that
 * do not show HTML. Failures are logged, never shown to the caller.
 */
public class SmtpEmailService implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(SmtpEmailService.class);
    private static final String SENDER_NAME = "ReadWrite Kids";

    private final JavaMailSender sender;
    private final String from;

    public SmtpEmailService(JavaMailSender sender, String from) {
        this.sender = sender;
        this.from = from;
    }

    /** Subject, plain text and HTML of one email. */
    public record Content(String subject, String text, String html) {}

    @Override
    @Async
    public void sendPasswordReset(String to, String resetLink, int validMinutes) {
        send(to, passwordReset(resetLink, validMinutes), "password reset");
    }

    @Override
    @Async
    public void sendEmailVerification(String to, String verifyLink, int validHours) {
        send(to, emailVerification(verifyLink, validHours), "verification");
    }

    static Content passwordReset(String link, int minutes) {
        String text = """
                Hello,

                Someone asked to reset the password for your ReadWrite Kids account.
                To choose a new password, open this link within %d minutes:

                %s

                If you did not ask for this, you can ignore this email. Your password has not changed.

                ReadWrite Kids
                """.formatted(minutes, link);
        String html = EmailTemplate.wrap(
                EmailTemplate.heading("Reset your password")
                        + EmailTemplate.paragraph("Hello,")
                        + EmailTemplate.paragraph("Someone asked to reset the password for your ReadWrite Kids account. "
                                + "Choose a new password with the button below.")
                        + EmailTemplate.button("Choose a new password", link)
                        + EmailTemplate.note("The link works once and stops working after " + minutes + " minutes.")
                        + EmailTemplate.note("If you did not ask for this, you can ignore this email. "
                                + "Your password has not changed."));
        return new Content("Reset your ReadWrite Kids password", text, html);
    }

    static Content emailVerification(String link, int hours) {
        String text = """
                Hello,

                Please confirm this email address for your ReadWrite Kids account. Confirming means you can
                get back in if you ever forget your password.
                Open this link within %d hours:

                %s

                If you did not create an account, you can ignore this email.

                ReadWrite Kids
                """.formatted(hours, link);
        String html = EmailTemplate.wrap(
                EmailTemplate.heading("Confirm your email")
                        + EmailTemplate.paragraph("Hello,")
                        + EmailTemplate.paragraph("Welcome to ReadWrite Kids. Please confirm this email address, "
                                + "so you can get back in if you ever forget your password.")
                        + EmailTemplate.button("Confirm my email", link)
                        + EmailTemplate.note("The link stops working after " + hours + " hours.")
                        + EmailTemplate.note("If you did not create an account, you can ignore this email."));
        return new Content("Confirm your ReadWrite Kids email", text, html);
    }

    private void send(String to, Content c, String kind) {
        try {
            MimeMessage message = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(from, SENDER_NAME);
            helper.setTo(to);
            helper.setSubject(c.subject());
            helper.setText(c.text(), c.html());
            sender.send(message);
            log.info("Sent {} email", kind);
        } catch (Exception e) {
            log.error("Could not send {} email: {}", kind, e.getClass().getSimpleName());
        }
    }
}
