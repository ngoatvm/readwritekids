package za.co.readwritekids.dto;

import java.time.Instant;
import java.util.UUID;
import za.co.readwritekids.entity.Consent;

public record ConsentResponse(UUID id, String type, String version, Instant acceptedAt, Instant revokedAt) {

    public static ConsentResponse from(Consent c) {
        return new ConsentResponse(c.getId(), c.getType().name(), c.getVersion(), c.getAcceptedAt(), c.getRevokedAt());
    }
}
