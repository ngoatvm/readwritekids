package za.co.readwritekids.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import za.co.readwritekids.entity.LessonAttempt;
import za.co.readwritekids.entity.StepResultData;

/** Same rules as the apps' adaptive tests (web adaptive.test.ts, Flutter adaptive_test.dart). */
class SkillProgressCalculatorTest {

    private SkillProgressCalculator calc;
    private static final Instant T0 = Instant.parse("2026-12-01T00:00:00Z");

    @BeforeEach
    void setUp() throws Exception {
        calc = new SkillProgressCalculator(new CurriculumService(new ObjectMapper()));
    }

    private static StepResultData step(String id, int items, int errors, int hints) {
        return new StepResultData(id, items, errors, hints);
    }

    private static LessonAttempt attempt(String lessonId, int day, StepResultData... steps) {
        LessonAttempt a = new LessonAttempt();
        a.setClientAttemptId(UUID.randomUUID());
        a.setChildId(UUID.randomUUID());
        a.setLessonId(lessonId);
        a.setStartedAt(T0.plus(Duration.ofDays(day)));
        a.setFinishedAt(T0.plus(Duration.ofDays(day)).plusSeconds(300));
        a.setSteps(List.of(steps));
        return a;
    }

    @Test
    void secureNeeds80PercentAndAtMostTwoHints() {
        assertThat(calc.lessonOutcome("letter-a", List.of(step("identify", 4, 1, 0)))).isEqualTo("secure");
        assertThat(calc.lessonOutcome("letter-a", List.of(step("identify", 3, 1, 0)))).isEqualTo("developing");
        assertThat(calc.lessonOutcome("letter-a", List.of(step("identify", 5, 0, 3)))).isEqualTo("developing");
    }

    @Test
    void listeningOnlyStepsGiveNoEvidence() {
        assertThat(calc.lessonOutcome("letter-a", List.of(step("welcome", 0, 0, 0), step("hear", 0, 0, 0)))).isEqualTo("developing");
        assertThat(calc.recompute(List.of(attempt("letter-a", 0, step("meet", 0, 0, 0))))).isEmpty();
    }

    @Test
    void eachStepCountsForItsOwnSkills() {
        var s = calc.recompute(List.of(attempt("letter-k", 0, step("identify", 3, 0, 0), step("word", 1, 3, 0))));
        assertThat(s.keySet()).containsExactlyInAnyOrder("letter-recognition-K", "letter-sound-k");
        assertThat(s.get("letter-sound-k").level()).isEqualTo("developing");
    }

    @Test
    void popGameScoresEachLetterOnItsOwn() {
        var s = calc.recompute(List.of(attempt("play-letters", 0, step("pop-m", 5, 0, 0), step("pop-d", 5, 3, 1))));
        assertThat(s.get("letter-recognition-M").level()).isEqualTo("consolidating");
        assertThat(s.get("letter-recognition-D").level()).isEqualTo("developing");
        assertThat(calc.skillOutcomes("play-letters", List.of(step("pop-z", 5, 0, 0)))).isEmpty();
    }

    @Test
    void reviewSpacingIs1_3_7_21DaysAndResetsWhenNotSecure() {
        var good = step("spell", 12, 0, 0);
        var attempts = new java.util.ArrayList<LessonAttempt>();
        int[] expectDays = {1, 3, 7, 21, 21};
        String[] expectLevel = {"consolidating", "consolidating", "secure", "secure", "secure"};
        for (int i = 0; i < 5; i++) {
            attempts.add(attempt("write-cvc-2", i * 30, good));
            var c = calc.recompute(attempts).get("sp-segment-cvc");
            assertThat(c.stage()).isEqualTo(Math.min(i + 1, 4));
            assertThat(c.level()).isEqualTo(expectLevel[i]);
            assertThat(Duration.between(c.lastPracticed(), c.nextReview()).toDays()).isEqualTo(expectDays[i]);
        }
        attempts.add(attempt("write-cvc-2", 200, step("spell", 2, 3, 0)));
        var c = calc.recompute(attempts).get("sp-segment-cvc");
        assertThat(c.stage()).isZero();
        assertThat(c.level()).isEqualTo("developing");
        assertThat(Duration.between(c.lastPracticed(), c.nextReview()).toDays()).isEqualTo(1);
    }

    @Test
    void replaysInFinishOrderWhateverTheSyncOrder() {
        var early = attempt("read-cvc-2", 0, step("blend", 1, 4, 0));
        var late = attempt("read-cvc-2", 5, step("blend", 4, 0, 0));
        var a = calc.recompute(List.of(early, late)).get("bd-blend-cvc-2");
        var b = calc.recompute(List.of(late, early)).get("bd-blend-cvc-2");
        assertThat(a).isEqualTo(b);
        assertThat(a.stage()).isEqualTo(1);
    }
}
