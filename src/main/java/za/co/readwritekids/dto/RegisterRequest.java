package za.co.readwritekids.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Email is required")
        @Email(message = "Email format is invalid")
        @Size(max = 254, message = "Email is too long")
        String email,

        // BCrypt only uses the first 72 bytes, so longer passwords are rejected rather than truncated.
        @NotBlank(message = "Password is required")
        @Size(min = 10, max = 72, message = "Password must be 10 to 72 characters")
        String password,

        @Size(max = 100, message = "Name is too long")
        String displayName) {}
