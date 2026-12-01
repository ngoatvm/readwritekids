package za.co.readwritekids.dto;

import java.time.Instant;

public record SkillStateResponse(String skillId, String title, String strand, int stage, String level,
                                 Instant lastPracticed, Instant nextReview, boolean reviewDue) {}
