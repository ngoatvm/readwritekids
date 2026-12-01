package za.co.readwritekids.security;

import java.util.UUID;
import za.co.readwritekids.entity.Caregiver;

/** The caller identity placed in the security context by {@link JwtAuthenticationFilter}. */
public record AuthenticatedCaregiver(UUID id, Caregiver.Role role) {}
