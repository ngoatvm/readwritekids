package za.co.readwritekids.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** What a caregiver sees on the progress dashboard. */
public record ProgressResponse(UUID childId, String curriculumVersion, long attemptCount, Instant lastActivityAt,
                               List<SkillStateResponse> skills, List<AttemptSummary> recentAttempts) {

    public record AttemptSummary(UUID attemptId, String lessonId, Instant finishedAt, String outcome) {}
}
