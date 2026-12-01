package za.co.readwritekids.dto;

/** Returned by register, login and refresh. Keep the refresh token in secure storage. */
public record AuthResponse(
        CaregiverResponse caregiver,
        String accessToken,
        String refreshToken,
        String tokenType,
        long expiresInSeconds) {}
