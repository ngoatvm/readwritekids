package za.co.readwritekids.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import za.co.readwritekids.entity.Consent;

public record ConsentRequest(
        @NotNull(message = "Consent type is required") Consent.Type type,
        @NotBlank(message = "Consent version is required") @Size(max = 40) String version) {}
