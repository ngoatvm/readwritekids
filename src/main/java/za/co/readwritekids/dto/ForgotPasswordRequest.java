package za.co.readwritekids.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ForgotPasswordRequest(
        @NotBlank(message = "Email is required") @Email(message = "Email format is invalid") @Size(max = 254) String email) {}
