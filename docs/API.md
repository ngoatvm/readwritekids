# API Guide

Full machine-readable spec: [openapi.json](openapi.json). Live Swagger UI at `/swagger-ui.html` (dev and test only). Versioning: the first version is unprefixed under `/api`. Breaking changes will move to `/api/v2`.

## Conventions

**Success:** `{ "success": true, "data": ..., "timestamp": "..." }`

**Error:** `{ "success": false, "error": { "code": "...", "message": "...", "details": [{ "field": "...", "message": "..." }] }, "timestamp": "..." }`

**Auth:** `Authorization: Bearer <accessToken>`. Access tokens last 15 minutes. All times are ISO-8601 in UTC with an offset (for example `2026-12-01T08:00:00Z`). Dart apps must send `DateTime.toUtc().toIso8601String()`.

| Status | Meaning |
|---|---|
| 400 | Validation error or malformed request (`VALIDATION_ERROR`, `BAD_REQUEST`, `CONSENT_VERSION_MISMATCH`) |
| 401 | Missing, invalid or expired token, or bad credentials |
| 403 | Not allowed (`CONSENT_REQUIRED`, `ACCOUNT_SUSPENDED`, `WRONG_PASSWORD`) |
| 404 | Not found, or not yours |
| 409 | Conflict (`EMAIL_TAKEN`, `CHILD_LIMIT`) |
| 429 | Rate limited or account temporarily locked |

## Endpoints

| Method and path | Auth | Purpose |
|---|---|---|
| `POST /api/auth/register` | no | Create a caregiver account. Returns tokens. |
| `POST /api/auth/login` | no | Sign in. Returns tokens. |
| `POST /api/auth/refresh` | no | Exchange a refresh token for a new pair. The old token stops working. |
| `POST /api/auth/logout` | no | End the session the refresh token belongs to. |
| `POST /api/auth/forgot-password` | no | Body `{email}`. Always 200. Emails a reset link if the account exists. |
| `POST /api/auth/reset-password` | no | Body `{token, newPassword}`. Single use. Revokes all sessions. 400 `INVALID_RESET_TOKEN` if used or expired. |
| `POST /api/auth/verify-email` | no | Body `{token}`. Confirms the email address from the emailed link. Single use. 400 `INVALID_VERIFICATION_TOKEN` if used or expired. |
| `POST /api/auth/resend-verification` | yes | Sends a new confirmation link. Does nothing if already confirmed or one was sent in the last 2 minutes. |
| `GET /api/auth/me` | yes | Current caregiver. Includes `emailVerified`. |
| `GET /api/account/export` | yes | Everything stored for the account, as JSON (`readwritekids-export-v1`). Sent with `Cache-Control: no-store`. |
| `POST /api/auth/delete-account` | yes | Delete the account and all children's data. Needs `{ "password" }`. |
| `GET /api/consents` | yes | Consent history, current notice version, and whether it is accepted. |
| `POST /api/consents` | yes | Accept the current notice: `{ "type": "CHILD_DATA", "version": "<current>" }`. |
| `POST /api/consents/{id}/revoke` | yes | Withdraw consent. |
| `GET/POST /api/children` | yes | List or create child profiles (consent required, up to 6). |
| `GET/PUT/DELETE /api/children/{id}` | yes | Read, update, or permanently delete a child and their progress. |
| `POST /api/children/{id}/sync` | yes | Upload queued lesson results. |
| `GET /api/children/{id}/progress` | yes | Skill states and recent attempts for the caregiver. |
| `GET /api/curriculum` | no | The versioned skill map. Cacheable, supports `If-None-Match`. |
| `GET /actuator/health` | no | Health check. |

## Sign-in flow for the apps
1. Register or log in. Keep `refreshToken` in secure storage (Keychain or Keystore), `accessToken` in memory.
2. On a 401 from any call, call `/api/auth/refresh` once, store the new pair, retry the original call. Do not run two refreshes at the same time: a second use of the same token ends the session.
3. If refresh returns 401, sign the caregiver out.
4. Call `GET /api/consents`. If `hasCurrentConsent` is false, show the notice and `POST /api/consents` with `currentVersion`.

## Sync protocol

The apps already queue each finished lesson in a local outbox with an id. To sync:

```json
POST /api/children/{childId}/sync
{
  "events": [
    {
      "id": "<outbox event id>",
      "type": "lesson_attempt",
      "payload": {
        "id": "<attempt id from the device>",
        "lessonId": "letter-a",
        "startedAt": "2026-12-01T08:00:00Z",
        "finishedAt": "2026-12-01T08:05:00Z",
        "steps": [{ "stepId": "identify", "items": 3, "errors": 0, "hints": 0 }]
      }
    }
  ]
}
```

Response `data`:
- `results[]`: one per event, `APPLIED`, `DUPLICATE` (already stored, safe to remove from the outbox) or `REJECTED` with a `reason` (`UNKNOWN_EVENT_TYPE`, `UNKNOWN_LESSON`, `UNKNOWN_STEP`, `INVALID_TIME_RANGE`, `TIMESTAMP_IN_FUTURE`). Rejected events will never succeed: drop them.
- `skills[]`: the authoritative skill states. Replace local skill states with these.
- `curriculumVersion`, `serverTime`.

Rules:
- Up to 100 events per request and 20 steps per attempt. Resending is always safe.
- **Conflict handling:** attempts are an append-only log, so devices cannot overwrite each other. The server recomputes skill states by replaying all attempts in `finishedAt` order using the published adaptation rules, so the result does not depend on arrival order.
- The server decides each attempt's `outcome` from the steps. A client-supplied outcome is ignored.
- Event times more than 10 minutes in the future are rejected, to tolerate small clock drift only.

## Not covered yet
Subscriptions, offline lesson package downloads, admin and content endpoints.
