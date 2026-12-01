package za.co.readwritekids.service;

import java.time.Clock;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.UUID;
import za.co.readwritekids.dto.AccountExport;
import za.co.readwritekids.entity.Caregiver;
import za.co.readwritekids.exception.ResourceNotFoundException;
import za.co.readwritekids.repository.CaregiverRepository;
import za.co.readwritekids.repository.ChildRepository;
import za.co.readwritekids.repository.ConsentRepository;
import za.co.readwritekids.repository.LessonAttemptRepository;
import za.co.readwritekids.repository.SkillStateRepository;

/** Builds the caregiver's copy of their data (right of access). Password hashes and tokens are never included. */
@Service
public class AccountExportService {

    private final CaregiverRepository caregivers;
    private final ConsentRepository consents;
    private final ChildRepository children;
    private final LessonAttemptRepository attempts;
    private final SkillStateRepository skills;
    private final Clock clock;

    public AccountExportService(CaregiverRepository caregivers, ConsentRepository consents,
                                ChildRepository children, LessonAttemptRepository attempts,
                                SkillStateRepository skills, Clock clock) {
        this.caregivers = caregivers;
        this.consents = consents;
        this.children = children;
        this.attempts = attempts;
        this.skills = skills;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public AccountExport export(UUID caregiverId) {
        Caregiver c = caregivers.findById(caregiverId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        var consentItems = consents.findByCaregiverIdOrderByAcceptedAtDesc(caregiverId).stream()
                .map(x -> new AccountExport.ConsentItem(x.getType().name(), x.getVersion(), x.getAcceptedAt(),
                        x.getRevokedAt()))
                .toList();
        List<AccountExport.ChildItem> childItems = children.findByCaregiverIdOrderByCreatedAtAsc(caregiverId).stream()
                .map(ch -> new AccountExport.ChildItem(ch.getId(), ch.getNickname(), ch.getAvatar(),
                        ch.getAgeBand(), ch.getStartLevel(), ch.getCreatedAt(),
                        attempts.findByChildIdOrderByFinishedAtAsc(ch.getId()).stream()
                                .map(a -> new AccountExport.AttemptItem(a.getClientAttemptId(), a.getLessonId(),
                                        a.getStartedAt(), a.getFinishedAt(), a.getOutcome(), a.getSteps()))
                                .toList(),
                        skills.findByChildId(ch.getId()).stream()
                                .map(s -> new AccountExport.SkillItem(s.getSkillId(), s.getStage(), s.getLevel(),
                                        s.getLastPracticed(), s.getNextReview()))
                                .toList()))
                .toList();
        return new AccountExport(clock.instant(), "readwritekids-export-v1",
                new AccountExport.Account(c.getId(), c.getEmail(), c.getDisplayName(),
                        c.getEmailVerifiedAt() != null, c.getCreatedAt()),
                consentItems, childItems);
    }
}
