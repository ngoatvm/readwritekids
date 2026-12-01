package za.co.readwritekids.dto;

import java.time.Instant;
import java.util.UUID;
import za.co.readwritekids.entity.Child;

public record ChildResponse(UUID id, String nickname, String avatar, String ageBand, String startLevel,
                            Instant createdAt) {

    public static ChildResponse from(Child c) {
        return new ChildResponse(c.getId(), c.getNickname(), c.getAvatar(), c.getAgeBand(), c.getStartLevel(),
                c.getCreatedAt());
    }
}
