package za.co.readwritekids.service;

/** Sends the few transactional emails the app needs. Implementations must not block requests. */
public interface EmailService {

    void sendPasswordReset(String to, String resetLink, int validMinutes);

    void sendEmailVerification(String to, String verifyLink, int validHours);
}
