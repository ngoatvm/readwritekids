package za.co.readwritekids.dto;

import java.util.List;

/** Consent history plus whether the caregiver has accepted the notice version now in force. */
public record ConsentStatusResponse(String currentVersion, boolean hasCurrentConsent, List<ConsentResponse> consents) {}
