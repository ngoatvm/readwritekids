package za.co.readwritekids.repository;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import za.co.readwritekids.entity.SkillState;

@Repository
public interface SkillStateRepository extends JpaRepository<SkillState, UUID> {

    List<SkillState> findByChildId(UUID childId);
}
