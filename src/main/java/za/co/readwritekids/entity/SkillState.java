package za.co.readwritekids.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "skill_states")
@Getter
@Setter
@NoArgsConstructor
public class SkillState {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(columnDefinition = "uuid", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "child_id", columnDefinition = "uuid", nullable = false, updatable = false)
    private UUID childId;

    @Column(name = "skill_id", nullable = false, length = 80)
    private String skillId;

    @Column(nullable = false)
    private short stage;

    @Column(nullable = false, length = 16)
    private String level;

    @Column(name = "last_practiced", nullable = false)
    private Instant lastPracticed;

    @Column(name = "next_review", nullable = false)
    private Instant nextReview;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    @PreUpdate
    void touch() {
        updatedAt = Instant.now();
    }
}
