package za.co.readwritekids.entity;

/** What a child did in one lesson step, stored inside {@link LessonAttempt#getSteps()}. */
public record StepResultData(String stepId, int items, int errors, int hints) {}
