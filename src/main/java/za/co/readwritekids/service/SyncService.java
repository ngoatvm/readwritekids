package za.co.readwritekids.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import za.co.readwritekids.dto.ProgressResponse;
import za.co.readwritekids.dto.SkillStateResponse;
import za.co.readwritekids.dto.SyncRequest;
import za.co.readwritekids.dto.SyncResponse;
import za.co.readwritekids.dto.SyncResponse.EventResult;
import za.co.readwritekids.dto.SyncResponse.Status;
import za.co.readwritekids.entity.LessonAttempt;
import za.co.readwritekids.entity.SkillState;
import za.co.readwritekids.entity.StepResultData;
import za.co.readwritekids.repository.LessonAttemptRepository;
import za.co.readwritekids.repository.SkillStateRepository;

/**
 * Progress synchronisation. Attempts are an append-only log, so devices cannot conflict:
 * the server stores each new attempt once and recomputes skill states from the whole log.
 */
@Service
public class SyncService {

    private static final Logger log = LoggerFactory.getLogger(SyncService.class);
    /** Devices may have a wrong clock. Allow a little drift, reject attempts from the future. */
    private static final Duration MAX_CLOCK_SKEW = Duration.ofMinutes(10);
    private static final String EVENT_LESSON_ATTEMPT = "lesson_attempt";

    private final ChildService children;
    private final ConsentService consents;
    private final CurriculumService curriculum;
    private final SkillProgressCalculator calculator;
    private final LessonAttemptRepository attempts;
    private final SkillStateRepository skillStates;
    private final Clock clock;

    public SyncService(ChildService children, ConsentService consents, CurriculumService curriculum,
                       SkillProgressCalculator calculator, LessonAttemptRepository attempts,
                       SkillStateRepository skillStates, Clock clock) {
        this.children = children;
        this.consents = consents;
        this.curriculum = curriculum;
        this.calculator = calculator;
        this.attempts = attempts;
        this.skillStates = skillStates;
        this.clock = clock;
    }

    @Transactional
    public SyncResponse sync(UUID caregiverId, UUID childId, SyncRequest request) {
        children.owned(caregiverId, childId);
        consents.requireCurrentConsent(caregiverId);

        Instant now = clock.instant();
        Set<UUID> attemptIds = request.events().stream()
                .map(e -> e.payload().id()).collect(Collectors.toSet());
        Set<UUID> known = attempts.findByChildIdAndClientAttemptIdIn(childId, attemptIds).stream()
                .map(LessonAttempt::getClientAttemptId).collect(Collectors.toCollection(HashSet::new));

        List<EventResult> results = new ArrayList<>();
        boolean changed = false;
        for (SyncRequest.Event event : request.events()) {
            var p = event.payload();
            String rejection = validate(event, now);
            if (rejection != null) {
                results.add(new EventResult(event.id(), Status.REJECTED, rejection));
            } else if (known.contains(p.id())) {
                results.add(new EventResult(event.id(), Status.DUPLICATE, null));
            } else {
                LessonAttempt a = new LessonAttempt();
                a.setChildId(childId);
                a.setClientAttemptId(p.id());
                a.setLessonId(p.lessonId());
                a.setStartedAt(p.startedAt());
                a.setFinishedAt(p.finishedAt());
                List<StepResultData> steps = p.steps().stream()
                        .map(s -> new StepResultData(s.stepId(), s.items(), s.errors(), s.hints())).toList();
                a.setSteps(steps);
                // The server decides the outcome from the evidence; a client value is never trusted.
                a.setOutcome(calculator.lessonOutcome(p.lessonId(), steps));
                attempts.save(a);
                known.add(p.id());
                results.add(new EventResult(event.id(), Status.APPLIED, null));
                changed = true;
            }
        }
        if (changed) {
            rebuildSkillStates(childId);
        }
        long applied = results.stream().filter(r -> r.status() == Status.APPLIED).count();
        log.info("Sync events={} applied={}", results.size(), applied);
        return new SyncResponse(results, skillResponses(childId, now), curriculum.version(), now);
    }

    @Transactional(readOnly = true)
    public ProgressResponse progress(UUID caregiverId, UUID childId) {
        children.owned(caregiverId, childId);
        Instant now = clock.instant();
        List<LessonAttempt> all = attempts.findByChildIdOrderByFinishedAtAsc(childId);
        List<ProgressResponse.AttemptSummary> recent = all.stream()
                .sorted(Comparator.comparing(LessonAttempt::getFinishedAt).reversed())
                .limit(10)
                .map(a -> new ProgressResponse.AttemptSummary(a.getClientAttemptId(), a.getLessonId(),
                        a.getFinishedAt(), a.getOutcome()))
                .toList();
        Instant last = all.isEmpty() ? null : all.get(all.size() - 1).getFinishedAt();
        return new ProgressResponse(childId, curriculum.version(), all.size(), last, skillResponses(childId, now), recent);
    }

    private String validate(SyncRequest.Event event, Instant now) {
        var p = event.payload();
        if (!EVENT_LESSON_ATTEMPT.equals(event.type())) {
            return "UNKNOWN_EVENT_TYPE";
        }
        var steps = curriculum.lessonSteps(p.lessonId());
        if (steps.isEmpty()) {
            return "UNKNOWN_LESSON";
        }
        for (var s : p.steps()) {
            if (!steps.get().containsKey(s.stepId())) {
                return "UNKNOWN_STEP";
            }
        }
        if (p.finishedAt().isBefore(p.startedAt())) {
            return "INVALID_TIME_RANGE";
        }
        if (p.finishedAt().isAfter(now.plus(MAX_CLOCK_SKEW))) {
            return "TIMESTAMP_IN_FUTURE";
        }
        return null;
    }

    private void rebuildSkillStates(UUID childId) {
        var computed = calculator.recompute(attempts.findByChildIdOrderByFinishedAtAsc(childId));
        Map<String, SkillState> existing = skillStates.findByChildId(childId).stream()
                .collect(Collectors.toMap(SkillState::getSkillId, Function.identity()));
        computed.forEach((skillId, c) -> {
            SkillState s = existing.getOrDefault(skillId, new SkillState());
            s.setChildId(childId);
            s.setSkillId(skillId);
            s.setStage((short) c.stage());
            s.setLevel(c.level());
            s.setLastPracticed(c.lastPracticed());
            s.setNextReview(c.nextReview());
            skillStates.save(s);
        });
    }

    private List<SkillStateResponse> skillResponses(UUID childId, Instant now) {
        return skillStates.findByChildId(childId).stream()
                .sorted(Comparator.comparing(SkillState::getSkillId))
                .map(s -> {
                    var info = curriculum.skill(s.getSkillId());
                    return new SkillStateResponse(s.getSkillId(),
                            info.map(CurriculumService.SkillInfo::title).orElse(s.getSkillId()),
                            info.map(CurriculumService.SkillInfo::strand).orElse("unknown"),
                            s.getStage(), s.getLevel(), s.getLastPracticed(), s.getNextReview(),
                            !s.getNextReview().isAfter(now));
                })
                .toList();
    }
}
