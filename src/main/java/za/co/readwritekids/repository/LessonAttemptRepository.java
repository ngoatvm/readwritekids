package za.co.readwritekids.repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import za.co.readwritekids.entity.LessonAttempt;

@Repository
public interface LessonAttemptRepository extends JpaRepository<LessonAttempt, UUID> {

    List<LessonAttempt> findByChildIdOrderByFinishedAtAsc(UUID childId);

    List<LessonAttempt> findByChildIdAndClientAttemptIdIn(UUID childId, Collection<UUID> clientAttemptIds);

    long countByChildId(UUID childId);
}
