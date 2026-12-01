package za.co.readwritekids.service;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;
import za.co.readwritekids.entity.LessonAttempt;
import za.co.readwritekids.entity.StepResultData;

/**
 * Transparent, rule-based adaptation. The same rules run in the web and Flutter apps
 * (rules version 1.0):
 * <ul>
 *   <li>A skill is secure for a session at accuracy >= minAccuracy with hints <= maxHints.</li>
 *   <li>Secure: advance the review stage and space the next review further out.</li>
 *   <li>Otherwise: reset to stage 0 and review again the next day.</li>
 * </ul>
 * Progress is recomputed by replaying all attempts in finish order, so the result does not
 * depend on the order in which devices happened to sync.
 */
@Component
public class SkillProgressCalculator {

    /** Computed state for one skill. */
    public record Computed(String skillId, int stage, String level, Instant lastPracticed, Instant nextReview) {}

    private final CurriculumService curriculum;

    public SkillProgressCalculator(CurriculumService curriculum) {
        this.curriculum = curriculum;
    }

    /** True when the steps meet the "secure" bar for one skill. */
    public boolean isSecure(List<StepResultData> steps) {
        if (steps.isEmpty()) {
            return false;
        }
        int items = steps.stream().mapToInt(StepResultData::items).sum();
        int errors = steps.stream().mapToInt(StepResultData::errors).sum();
        int hints = steps.stream().mapToInt(StepResultData::hints).sum();
        double accuracy = items + errors == 0 ? 0 : (double) items / (items + errors);
        var rules = curriculum.rules();
        return accuracy >= rules.minAccuracy() && hints <= rules.maxHints();
    }

    /** Per-skill outcome of one attempt: skill id to secure(true)/developing(false). */
    public Map<String, Boolean> skillOutcomes(String lessonId, List<StepResultData> steps) {
        Map<String, List<String>> evidence = curriculum.lessonSteps(lessonId).orElse(Map.of());
        Map<String, List<StepResultData>> bySkill = new LinkedHashMap<>();
        for (StepResultData step : steps) {
            for (String skill : evidence.getOrDefault(step.stepId(), List.of())) {
                bySkill.computeIfAbsent(skill, k -> new ArrayList<>()).add(step);
            }
        }
        Map<String, Boolean> out = new LinkedHashMap<>();
        bySkill.forEach((skill, list) -> out.put(skill, isSecure(list)));
        return out;
    }

    /** Lesson outcome: every evidenced skill secure. A lesson with no evidence is "developing". */
    public String lessonOutcome(String lessonId, List<StepResultData> steps) {
        Map<String, Boolean> o = skillOutcomes(lessonId, steps);
        return !o.isEmpty() && o.values().stream().allMatch(Boolean::booleanValue) ? "secure" : "developing";
    }

    /** Replays attempts in finish order and returns the resulting state per skill. */
    public Map<String, Computed> recompute(List<LessonAttempt> attempts) {
        List<LessonAttempt> ordered = new ArrayList<>(attempts);
        ordered.sort(Comparator.comparing(LessonAttempt::getFinishedAt)
                .thenComparing(LessonAttempt::getClientAttemptId));
        var intervals = curriculum.rules().reviewIntervalDays();
        int maxStage = intervals.size();
        Map<String, Computed> state = new HashMap<>();
        for (LessonAttempt attempt : ordered) {
            Instant at = attempt.getFinishedAt();
            skillOutcomes(attempt.getLessonId(), attempt.getSteps()).forEach((skill, secure) -> {
                int previous = state.containsKey(skill) ? state.get(skill).stage() : 0;
                int stage = secure ? Math.min(previous + 1, maxStage) : 0;
                int days = intervals.get(Math.max(stage - 1, 0));
                String level = !secure ? "developing" : stage >= 3 ? "secure" : "consolidating";
                state.put(skill, new Computed(skill, stage, level, at, at.plus(Duration.ofDays(days))));
            });
        }
        return state;
    }
}
