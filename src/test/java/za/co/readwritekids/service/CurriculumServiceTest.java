package za.co.readwritekids.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/** The startup content check: the real skill map passes, and broken maps are reported. */
class CurriculumServiceTest {

    private final ObjectMapper mapper = new ObjectMapper();
    private CurriculumService curriculum;
    private ObjectNode map;

    @BeforeEach
    void setUp() throws Exception {
        curriculum = new CurriculumService(mapper);
        map = curriculum.map().deepCopy();
    }

    private ObjectNode lesson(String id) {
        for (var l : ((ArrayNode) map.get("lessons"))) {
            if (l.get("id").asText().equals(id)) {
                return (ObjectNode) l;
            }
        }
        throw new IllegalArgumentException(id);
    }

    @Test
    void realSkillMapHasNoProblems() {
        assertThat(CurriculumService.problems(curriculum.map())).isEmpty();
    }

    @Test
    void knowsTheSet2LessonsAndTheirEvidence() {
        for (String id : List.of("letter-m", "letter-d", "letter-g", "letter-o", "letter-c", "letter-k", "read-cvc-2", "write-cvc-2")) {
            assertThat(curriculum.hasLesson(id)).as(id).isTrue();
        }
        assertThat(curriculum.lessonSteps("write-cvc-2").orElseThrow()).containsEntry("spell", List.of("sp-segment-cvc"));
        assertThat(curriculum.lessonSteps("play-letters").orElseThrow()).containsEntry("pop-k", List.of("letter-recognition-K"));
    }

    @Test
    void reportsAWordThatIsNotDecodable() {
        ((ArrayNode) lesson("read-cvc-2").get("words")).add("ship");
        assertThat(CurriculumService.problems(map)).anyMatch(p -> p.contains("read-cvc-2") && p.contains("'ship'"));
    }

    @Test
    void reportsADecodableWordWithUntaughtLetters() {
        for (var s : map.get("skills")) {
            if (s.get("id").asText().equals("bd-blend-cvc-1")) {
                ((ArrayNode) s.get("decodableWords")).add("dog");
            }
        }
        assertThat(CurriculumService.problems(map)).anyMatch(p -> p.contains("bd-blend-cvc-1") && p.contains("'dog'"));
    }

    @Test
    void reportsAnUnknownSkill() {
        ((ArrayNode) lesson("letter-m").get("steps").get(3).get("evidenceSkills")).add("letter-recognition-Q2");
        assertThat(CurriculumService.problems(map)).contains("lesson letter-m references unknown skill letter-recognition-Q2");
    }

    @Test
    void reportsARepeatedStep() {
        ArrayNode steps = (ArrayNode) lesson("write-cvc-2").get("steps");
        steps.add(steps.get(0).deepCopy());
        assertThat(CurriculumService.problems(map)).contains("lesson write-cvc-2 repeats step " + steps.get(0).get("id").asText());
    }

    @Test
    void reportsAnUnknownPrerequisiteAndADuplicateLesson() {
        lesson("letter-d").set("prerequisites", mapper.valueToTree(List.of("letter-q")));
        ((ArrayNode) map.get("lessons")).add(lesson("letter-a").deepCopy());
        assertThat(CurriculumService.problems(map))
                .contains("lesson letter-d needs unknown lesson letter-q", "duplicate lesson id letter-a");
    }

    @Test
    void reportsEmptyReviewIntervals() {
        ((ObjectNode) map.get("adaptation")).set("reviewIntervalDays", mapper.createArrayNode());
        assertThat(CurriculumService.problems(map)).contains("reviewIntervalDays is empty");
    }

    @Test
    void rulesMatchTheApps() {
        assertThat(curriculum.rules()).isEqualTo(new CurriculumService.Rules(0.8, 2, List.of(1, 3, 7, 21)));
    }
}
