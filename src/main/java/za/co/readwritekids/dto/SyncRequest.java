package za.co.readwritekids.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * A batch of results queued on a device. Safe to send again: attempts the server already has
 * come back as DUPLICATE. Timestamps must be ISO-8601 with a UTC offset (for example ...Z).
 */
public record SyncRequest(
        @NotEmpty(message = "At least one event is required")
        @Size(max = 100, message = "At most 100 events per request")
        @Valid
        List<Event> events) {

    public record Event(
            @NotNull(message = "Event id is required") UUID id,
            @NotBlank(message = "Event type is required") @Size(max = 40) String type,
            @NotNull(message = "Payload is required") @Valid AttemptPayload payload) {}

    public record AttemptPayload(
            /** Attempt id generated on the device; makes the event idempotent. */
            @NotNull(message = "Attempt id is required") UUID id,
            @NotBlank(message = "Lesson id is required") @Size(max = 80) String lessonId,
            @NotNull(message = "startedAt is required") Instant startedAt,
            @NotNull(message = "finishedAt is required") Instant finishedAt,
            @NotEmpty(message = "At least one step is required")
            @Size(max = 20, message = "At most 20 steps")
            @Valid
            List<StepPayload> steps) {}

    public record StepPayload(
            @NotBlank(message = "Step id is required") @Size(max = 40) String stepId,
            @Min(0) @Max(1000) int items,
            @Min(0) @Max(1000) int errors,
            @Min(0) @Max(1000) int hints) {}
}
