package za.co.readwritekids.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

/**
 * The versioned curriculum and skill map. Loaded once at startup from
 * {@code curriculum/skill-map-v1.json} and validated, so a broken map fails fast
 * instead of corrupting progress later.
 */
@Service
public class CurriculumService {

    /** Adaptation rules as published in the skill map. */
    public record Rules(double minAccuracy, int maxHints, List<Integer> reviewIntervalDays) {}

    public record SkillInfo(String id, String title, String strand, int stage) {}

    private final JsonNode map;
    private final Rules rules;
    private final Map<String, SkillInfo> skills = new HashMap<>();
    /** lessonId -> stepId -> skills the step gives evidence for. */
    private final Map<String, Map<String, List<String>>> lessonEvidence = new HashMap<>();

    public CurriculumService(ObjectMapper mapper) throws IOException {
        try (InputStream in = new ClassPathResource("curriculum/skill-map-v1.json").getInputStream()) {
            this.map = mapper.readTree(in);
        }
        JsonNode a = map.get("adaptation");
        List<Integer> intervals = new ArrayList<>();
        a.get("reviewIntervalDays").forEach(n -> intervals.add(n.asInt()));
        this.rules = new Rules(a.get("minAccuracy").asDouble(), a.get("maxHints").asInt(), List.copyOf(intervals));

        for (JsonNode s : map.get("skills")) {
            skills.put(s.get("id").asText(), new SkillInfo(s.get("id").asText(), s.get("title").asText(),
                    s.get("strand").asText(), s.get("stage").asInt()));
        }
        for (JsonNode l : map.get("lessons")) {
            Map<String, List<String>> steps = new HashMap<>();
            for (JsonNode st : l.get("steps")) {
                List<String> ev = new ArrayList<>();
                st.get("evidenceSkills").forEach(n -> ev.add(n.asText()));
                steps.put(st.get("id").asText(), List.copyOf(ev));
            }
            lessonEvidence.put(l.get("id").asText(), steps);
        }
        validate();
    }

    private void validate() {
        List<String> problems = problems(map);
        if (!problems.isEmpty()) {
            throw new IllegalStateException("Invalid skill map: " + problems);
        }
    }

    /**
     * Checks the skill map before the app accepts any results. Returns what is wrong, or an
     * empty list. Rules:
     * <ul>
     *   <li>lesson ids, and step ids within a lesson, are unique;</li>
     *   <li>every evidence skill and every prerequisite lesson exists;</li>
     *   <li>a lesson that lists {@code words} names a {@code wordsFrom} skill, and every word is on
     *       that skill's decodable list (so children only meet words made of taught letters);</li>
     *   <li>the adaptation rules have review intervals.</li>
     * </ul>
     */
    public static List<String> problems(JsonNode map) {
        List<String> problems = new ArrayList<>();
        Map<String, JsonNode> skillNodes = new HashMap<>();
        for (JsonNode s : map.get("skills")) {
            skillNodes.put(s.get("id").asText(), s);
        }
        skillNodes.forEach((id, s) -> {
            if (s.has("allowedLetters") && s.has("decodableWords")) {
                Set<String> letters = new HashSet<>();
                s.get("allowedLetters").forEach(n -> letters.add(n.asText()));
                s.get("decodableWords").forEach(n -> {
                    for (char ch : n.asText().toCharArray()) {
                        if (!letters.contains(String.valueOf(ch))) {
                            problems.add("skill " + id + " word '" + n.asText() + "' uses letter " + ch
                                    + " outside its allowed letters");
                            break;
                        }
                    }
                });
            }
        });
        Set<String> lessonIds = new HashSet<>();
        for (JsonNode l : map.get("lessons")) {
            String id = l.get("id").asText();
            if (!lessonIds.add(id)) {
                problems.add("duplicate lesson id " + id);
            }
        }
        for (JsonNode l : map.get("lessons")) {
            String lesson = l.get("id").asText();
            Set<String> stepIds = new HashSet<>();
            for (JsonNode st : l.get("steps")) {
                String step = st.get("id").asText();
                if (!stepIds.add(step)) {
                    problems.add("lesson " + lesson + " repeats step " + step);
                }
                st.get("evidenceSkills").forEach(n -> {
                    if (!skillNodes.containsKey(n.asText())) {
                        problems.add("lesson " + lesson + " references unknown skill " + n.asText());
                    }
                });
            }
            if (l.has("prerequisites")) {
                l.get("prerequisites").forEach(n -> {
                    if (!lessonIds.contains(n.asText())) {
                        problems.add("lesson " + lesson + " needs unknown lesson " + n.asText());
                    }
                });
            }
            if (l.has("words")) {
                JsonNode source = l.has("wordsFrom") ? skillNodes.get(l.get("wordsFrom").asText()) : null;
                if (source == null || !source.has("decodableWords")) {
                    problems.add("lesson " + lesson + " lists words but no wordsFrom skill with decodable words");
                } else {
                    Set<String> allowed = new HashSet<>();
                    source.get("decodableWords").forEach(n -> allowed.add(n.asText()));
                    l.get("words").forEach(n -> {
                        if (!allowed.contains(n.asText())) {
                            problems.add("lesson " + lesson + " word '" + n.asText() + "' is not decodable with "
                                    + l.get("wordsFrom").asText());
                        }
                    });
                }
            }
        }
        JsonNode intervals = map.path("adaptation").path("reviewIntervalDays");
        if (!intervals.isArray() || intervals.isEmpty()) {
            problems.add("reviewIntervalDays is empty");
        }
        return problems;
    }

    public JsonNode map() {
        return map;
    }

    public String version() {
        return map.get("version").asText();
    }

    public Rules rules() {
        return rules;
    }

    public Optional<SkillInfo> skill(String id) {
        return Optional.ofNullable(skills.get(id));
    }

    public boolean hasLesson(String lessonId) {
        return lessonEvidence.containsKey(lessonId);
    }

    /** Steps of a lesson with the skills each gives evidence for, or empty for an unknown lesson. */
    public Optional<Map<String, List<String>>> lessonSteps(String lessonId) {
        return Optional.ofNullable(lessonEvidence.get(lessonId));
    }
}
