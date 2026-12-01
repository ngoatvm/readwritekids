package za.co.readwritekids.service;

import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import za.co.readwritekids.dto.ChildRequest;
import za.co.readwritekids.dto.ChildResponse;
import za.co.readwritekids.entity.Child;
import za.co.readwritekids.exception.ApiException;
import za.co.readwritekids.exception.ResourceNotFoundException;
import za.co.readwritekids.repository.ChildRepository;

/** Child profiles. A child is only ever visible to the caregiver who owns it. */
@Service
public class ChildService {

    static final int MAX_CHILDREN_PER_CAREGIVER = 6;
    private static final Logger log = LoggerFactory.getLogger(ChildService.class);

    private final ChildRepository children;
    private final ConsentService consents;

    public ChildService(ChildRepository children, ConsentService consents) {
        this.children = children;
        this.consents = consents;
    }

    @Transactional(readOnly = true)
    public List<ChildResponse> list(UUID caregiverId) {
        return children.findByCaregiverIdOrderByCreatedAtAsc(caregiverId).stream().map(ChildResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ChildResponse get(UUID caregiverId, UUID childId) {
        return ChildResponse.from(owned(caregiverId, childId));
    }

    @Transactional
    public ChildResponse create(UUID caregiverId, ChildRequest req) {
        consents.requireCurrentConsent(caregiverId);
        if (children.countByCaregiverId(caregiverId) >= MAX_CHILDREN_PER_CAREGIVER) {
            throw ApiException.conflict("CHILD_LIMIT", "A caregiver can have up to " + MAX_CHILDREN_PER_CAREGIVER + " children");
        }
        Child c = new Child();
        c.setCaregiverId(caregiverId);
        apply(c, req);
        if (req.startLevel() != null) {
            c.setStartLevel(req.startLevel());
        }
        c = children.save(c);
        log.info("Child created caregiver={}", caregiverId);
        return ChildResponse.from(c);
    }

    @Transactional
    public ChildResponse update(UUID caregiverId, UUID childId, ChildRequest req) {
        Child c = owned(caregiverId, childId);
        apply(c, req);
        if (req.startLevel() != null) {
            c.setStartLevel(req.startLevel());
        }
        return ChildResponse.from(children.save(c));
    }

    /** Permanently deletes the child and, by database cascade, all attempts and skill states. */
    @Transactional
    public void delete(UUID caregiverId, UUID childId) {
        Child c = owned(caregiverId, childId);
        children.delete(c);
        log.info("Child deleted caregiver={}", caregiverId);
    }

    /** Ownership-checked lookup shared with other services. Unknown and not-yours look the same. */
    Child owned(UUID caregiverId, UUID childId) {
        return children.findByIdAndCaregiverId(childId, caregiverId)
                .orElseThrow(() -> new ResourceNotFoundException("Child not found"));
    }

    private void apply(Child c, ChildRequest req) {
        c.setNickname(req.nickname().trim());
        c.setAvatar(req.avatar().trim());
        c.setAgeBand(req.ageBand());
    }
}
