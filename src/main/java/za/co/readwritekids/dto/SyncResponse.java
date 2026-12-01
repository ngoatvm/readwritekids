package za.co.readwritekids.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Per-event results plus the server's authoritative skill states. Clients should replace their
 * local skill states with {@code skills} after a successful sync.
 */
public record SyncResponse(List<EventResult> results, List<SkillStateResponse> skills, String curriculumVersion,
                           Instant serverTime) {

    public enum Status { APPLIED, DUPLICATE, REJECTED }

    public record EventResult(UUID eventId, Status status, String reason) {}
}
