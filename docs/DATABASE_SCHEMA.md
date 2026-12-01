# Database Schema

PostgreSQL, managed by Flyway (`src/main/resources/db/migration`). Hibernate runs with `ddl-auto: validate`, so the app refuses to start if entities and schema disagree. All times are `TIMESTAMPTZ` (UTC). Ids are UUIDs.

Current version: `V1__initial_schema.sql`.

## Entity overview

```
caregivers 1──* refresh_tokens
caregivers 1──* consents
caregivers 1──* email_verification_tokens
caregivers 1──* children 1──* lesson_attempts
                         1──* skill_states
```

Everything under a caregiver is `ON DELETE CASCADE`. Deleting a child, or the whole account, removes all related rows in the same transaction.

## Tables

### caregivers
Parent or guardian accounts, and later staff.

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| email | varchar(255) | Stored lower-case. Unique. |
| password_hash | varchar(100) | BCrypt (cost 12). |
| display_name | varchar(100) | Optional. |
| role | varchar(20) | `CAREGIVER`, `CONTENT_ADMIN`, `PLATFORM_ADMIN` |
| status | varchar(20) | `ACTIVE`, `SUSPENDED` |
| failed_login_count | int | Reset on success or lock. |
| locked_until | timestamptz | Set after 5 failed logins for 15 minutes. |
| last_login_at, created_at, updated_at | timestamptz | |

### refresh_tokens
Opaque random tokens. Only the SHA-256 hash is stored.

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| caregiver_id | uuid FK | |
| family_id | uuid | One family per login session. Rotation keeps the family. |
| token_hash | varchar(64) | Unique. |
| expires_at | timestamptz | 30 days by default. |
| revoked_at | timestamptz | Set when rotated, logged out or revoked. |

A revoked token that is presented again revokes the whole family.

### consents
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| caregiver_id | uuid FK | |
| type | varchar(30) | `CHILD_DATA` |
| version | varchar(40) | The privacy notice version accepted. |
| accepted_at, revoked_at | timestamptz | |

Partial unique index: one active consent per caregiver, type and version.

### children
Data minimisation: nickname, avatar and age band only.

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| caregiver_id | uuid FK | Owner. Never changes. |
| nickname | varchar(30) | Letters, numbers, space, `-`, `'`. |
| avatar | varchar(16) | Emoji. |
| age_band | varchar(3) | `3-4`, `5-6`, `7-9` |
| start_level | varchar(20) | `letters-new`, `letters-some` |
| created_at, updated_at | timestamptz | |

### lesson_attempts
Append-only log of finished lessons from the apps.

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| child_id | uuid FK | |
| client_attempt_id | uuid | Generated on the device. `UNIQUE (child_id, client_attempt_id)` makes sync idempotent. |
| lesson_id | varchar(80) | Must exist in the curriculum. |
| started_at, finished_at | timestamptz | |
| outcome | varchar(12) | `secure` or `developing`. Computed by the server. |
| steps | jsonb | `[{stepId, items, errors, hints}]` |
| received_at | timestamptz | |

### skill_states
Current evidence and review schedule per skill. Always derivable from `lesson_attempts`; the server rebuilds it after each sync.

| Column | Type | Notes |
|---|---|---|
| child_id, skill_id | uuid, varchar(80) | `UNIQUE (child_id, skill_id)`. Skill ids come from the skill map. |
| stage | smallint | Spaced-review stage 0 to 4. |
| level | varchar(16) | `newSkill`, `developing`, `consolidating`, `secure` |
| last_practiced, next_review | timestamptz | |

### password_reset_tokens
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| caregiver_id | uuid FK | Deleted with the caregiver. |
| token_hash | varchar | SHA-256 of the emailed token. The token itself is never stored. |
| expires_at | timestamptz | |
| used_at | timestamptz | Set when the token is used or replaced. |
| created_at | timestamptz | Used for the 2-minute resend gap. |
### email_verification_tokens
Same shape as `password_reset_tokens`: `id`, `caregiver_id` (cascade delete), `token_hash` (SHA-256, unique), `expires_at`, `used_at`, `created_at`. `caregivers.email_verified_at` (timestamptz, null until confirmed) records the result. Added in migration `V3__email_verification.sql`. Existing accounts start unconfirmed.
## What is deliberately not stored
Full names, photos, voice recordings, location, school, contact details for children, device identifiers, advertising ids, or IP addresses.

## Not yet in the schema
Subscriptions and entitlements, offline download manifests, content-management tables, audit log, and scheduled cleanup of expired refresh tokens.
