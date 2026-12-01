package za.co.readwritekids.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import za.co.readwritekids.entity.StepResultData;

/** Everything stored about a caregiver account, in one document the caregiver can keep. */
public record AccountExport(
        Instant exportedAt,
        String format,
        Account account,
        List<ConsentItem> consents,
        List<ChildItem> children) {

    public record Account(UUID id, String email, String displayName, boolean emailVerified, Instant createdAt) {}

    public record ConsentItem(String type, String version, Instant acceptedAt, Instant revokedAt) {}

    public record ChildItem(UUID id, String nickname, String avatar, String ageBand, String startLevel,
                            Instant createdAt, List<AttemptItem> lessonAttempts, List<SkillItem> skills) {}

    public record AttemptItem(UUID id, String lessonId, Instant startedAt, Instant finishedAt, String outcome,
                              List<StepResultData> steps) {}

    public record SkillItem(String skillId, int stage, String level, Instant lastPracticed, Instant nextReview) {}
}
