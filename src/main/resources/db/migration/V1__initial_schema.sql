-- ReadWrite Kids: initial schema
-- Privacy by design: children are stored as nickname + avatar + age band only.
-- Everything about a child cascades when the child or the caregiver is deleted.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Caregiver accounts (parents / legal guardians) and staff
CREATE TABLE caregivers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    display_name VARCHAR(100),
    role VARCHAR(20) NOT NULL DEFAULT 'CAREGIVER'
        CHECK (role IN ('CAREGIVER', 'CONTENT_ADMIN', 'PLATFORM_ADMIN')),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'SUSPENDED')),
    failed_login_count INTEGER NOT NULL DEFAULT 0,
    locked_until TIMESTAMPTZ,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Emails are stored lower-case; uniqueness is enforced on that value.
CREATE UNIQUE INDEX uq_caregivers_email ON caregivers (email);

-- Refresh tokens are random, stored only as a SHA-256 hash, rotated on every use.
-- A rotated token that is presented again means theft: the whole family is revoked.
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    caregiver_id UUID NOT NULL REFERENCES caregivers (id) ON DELETE CASCADE,
    family_id UUID NOT NULL,
    token_hash VARCHAR(64) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX uq_refresh_tokens_hash ON refresh_tokens (token_hash);
CREATE INDEX idx_refresh_tokens_caregiver ON refresh_tokens (caregiver_id);
CREATE INDEX idx_refresh_tokens_family ON refresh_tokens (family_id);

-- Caregiver consent records, versioned against the privacy notice text
CREATE TABLE consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    caregiver_id UUID NOT NULL REFERENCES caregivers (id) ON DELETE CASCADE,
    type VARCHAR(30) NOT NULL CHECK (type IN ('CHILD_DATA')),
    version VARCHAR(40) NOT NULL,
    accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    revoked_at TIMESTAMPTZ
);
CREATE INDEX idx_consents_caregiver ON consents (caregiver_id);
CREATE UNIQUE INDEX uq_consents_active ON consents (caregiver_id, type, version) WHERE revoked_at IS NULL;

-- Child profiles, owned and controlled by a caregiver
CREATE TABLE children (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    caregiver_id UUID NOT NULL REFERENCES caregivers (id) ON DELETE CASCADE,
    nickname VARCHAR(30) NOT NULL,
    avatar VARCHAR(16) NOT NULL,
    age_band VARCHAR(3) NOT NULL CHECK (age_band IN ('3-4', '5-6', '7-9')),
    start_level VARCHAR(20) NOT NULL DEFAULT 'letters-new'
        CHECK (start_level IN ('letters-new', 'letters-some')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_children_caregiver ON children (caregiver_id);

-- Append-only log of finished lessons, synced from the apps.
-- (child_id, client_attempt_id) makes sync idempotent.
CREATE TABLE lesson_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    child_id UUID NOT NULL REFERENCES children (id) ON DELETE CASCADE,
    client_attempt_id UUID NOT NULL,
    lesson_id VARCHAR(80) NOT NULL,
    started_at TIMESTAMPTZ NOT NULL,
    finished_at TIMESTAMPTZ NOT NULL,
    outcome VARCHAR(12) NOT NULL CHECK (outcome IN ('secure', 'developing')),
    steps JSONB NOT NULL,
    received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_attempt_per_child UNIQUE (child_id, client_attempt_id)
);
CREATE INDEX idx_attempts_child_finished ON lesson_attempts (child_id, finished_at);

-- Current skill evidence and review schedule. Always derivable from lesson_attempts.
CREATE TABLE skill_states (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    child_id UUID NOT NULL REFERENCES children (id) ON DELETE CASCADE,
    skill_id VARCHAR(80) NOT NULL,
    stage SMALLINT NOT NULL CHECK (stage BETWEEN 0 AND 4),
    level VARCHAR(16) NOT NULL CHECK (level IN ('newSkill', 'developing', 'consolidating', 'secure')),
    last_practiced TIMESTAMPTZ NOT NULL,
    next_review TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_skill_per_child UNIQUE (child_id, skill_id)
);
CREATE INDEX idx_skill_states_child ON skill_states (child_id);
