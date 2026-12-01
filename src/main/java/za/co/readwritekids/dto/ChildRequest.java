package za.co.readwritekids.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Create or update a child profile. A nickname only: never ask for a full name. */
public record ChildRequest(
        @NotBlank(message = "Nickname is required")
        @Size(max = 30, message = "Nickname must be 30 characters or fewer")
        @Pattern(regexp = "^[\\p{L}\\p{N} '\\-]+$", message = "Nickname may contain letters, numbers, spaces, - and '")
        String nickname,

        @NotBlank(message = "Avatar is required")
        @Size(max = 16, message = "Avatar is too long")
        String avatar,

        @NotBlank(message = "Age band is required")
        @Pattern(regexp = "^(3-4|5-6|7-9)$", message = "Age band must be 3-4, 5-6 or 7-9")
        String ageBand,

        @Pattern(regexp = "^(letters-new|letters-some)$", message = "Start level must be letters-new or letters-some")
        String startLevel) {}
