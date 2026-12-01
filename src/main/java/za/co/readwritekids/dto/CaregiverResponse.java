package za.co.readwritekids.dto;

import java.util.UUID;
import za.co.readwritekids.entity.Caregiver;

public record CaregiverResponse(UUID id, String email, String displayName, String role, boolean emailVerified) {

    public static CaregiverResponse from(Caregiver c) {
        return new CaregiverResponse(c.getId(), c.getEmail(), c.getDisplayName(), c.getRole().name(),
                c.getEmailVerifiedAt() != null);
    }
}
