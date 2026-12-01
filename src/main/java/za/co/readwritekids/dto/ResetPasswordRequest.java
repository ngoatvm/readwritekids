package za.co.readwritekids.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResetPasswordRequest(
        @NotBlank(message = "Reset token is required") @Size(max = 200) String token,
        @NotBlank(message = "Password is required")
        @Size(min = 10, max = 72, message = "Password must be 10 to 72 characters")
        String newPassword) {}
