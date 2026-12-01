package za.co.readwritekids.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Re-entering the password confirms that the account owner really wants everything deleted. */
public record DeleteAccountRequest(@NotBlank(message = "Password is required") @Size(max = 72) String password) {}
