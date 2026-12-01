package za.co.readwritekids.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** A child profile. Nickname only: no surname, photo, location or contact details. */
@Entity
@Table(name = "children")
@Getter
@Setter
@NoArgsConstructor
public class Child {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(columnDefinition = "uuid", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "caregiver_id", columnDefinition = "uuid", nullable = false, updatable = false)
    private UUID caregiverId;

    @Column(nullable = false, length = 30)
    private String nickname;

    @Column(nullable = false, length = 16)
    private String avatar;

    @Column(name = "age_band", nullable = false, length = 3)
    private String ageBand;

    @Column(name = "start_level", nullable = false, length = 20)
    private String startLevel = "letters-new";

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }
}
