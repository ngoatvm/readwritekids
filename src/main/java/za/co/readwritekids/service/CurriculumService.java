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
        Set<String> problems = new HashSet<>();
        lessonEvidence.forEach((lesson, steps) -> steps.values().forEach(ev -> ev.forEach(id -> {
            if (!skills.containsKey(id)) {
                problems.add("lesson " + lesson + " references unknown skill " + id);
            }
        })));
        if (rules.reviewIntervalDays().isEmpty()) {
            problems.add("reviewIntervalDays is empty");
        }
        if (!problems.isEmpty()) {
            throw new IllegalStateException("Invalid skill map: " + problems);
        }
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
