package za.co.readwritekids.config;

import java.util.Properties;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.util.StringUtils;
import za.co.readwritekids.service.EmailService;
import za.co.readwritekids.service.LoggingEmailService;
import za.co.readwritekids.service.SmtpEmailService;

/**
 * Uses SMTP when MAIL_HOST is set, otherwise a logging stand-in. Email is sent off-thread.
 * Variable names match the ServiceMarket service: MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD.
 */
@Configuration
@EnableAsync
public class EmailConfig {

    @Bean
    public EmailService emailService(Environment env,
                                     @Value("${app.mail.host:}") String host,
                                     @Value("${app.mail.port:587}") int port,
                                     @Value("${app.mail.username:}") String username,
                                     @Value("${app.mail.password:}") String password,
                                     @Value("${app.mail.trust-host:}") String trustHost,
                                     @Value("${app.mail.from}") String from) {
        if (!StringUtils.hasText(host)) {
            return new LoggingEmailService(env.acceptsProfiles(Profiles.of("dev", "test")));
        }
        JavaMailSenderImpl sender = new JavaMailSenderImpl();
        sender.setHost(host);
        sender.setPort(port);
        Properties p = sender.getJavaMailProperties();
        p.put("mail.smtp.starttls.enable", "true");
        p.put("mail.smtp.connectiontimeout", "5000");
        p.put("mail.smtp.timeout", "5000");
        p.put("mail.smtp.writetimeout", "5000");
        if (StringUtils.hasText(username)) {
            sender.setUsername(username);
            sender.setPassword(password);
            p.put("mail.smtp.auth", "true");
        }
        if (StringUtils.hasText(trustHost)) {
            p.put("mail.smtp.ssl.trust", trustHost);
        }
        return new SmtpEmailService(sender, from);
    }
}
