# Milestone 2: Curriculum and Backend

Scope agreed: the curriculum and skill map, plus a Spring Boot and PostgreSQL backend with caregiver auth, child profiles, consent, sync and deletion. The apps are **not yet connected** to the backend. That is the next step.

## Delivered

| Deliverable | Where |
|---|---|
| Curriculum and skill map (153 skills, 8 stages, 12 strands, lesson-to-skill evidence, adaptation rules) | `src/main/resources/curriculum/skill-map-v1.json`, [curriculum/SKILL_MAP.md](curriculum/SKILL_MAP.md) |
| Backend (Spring Boot 3.2.1, Java 17+, PostgreSQL, Flyway) | repo root: `pom.xml`, `src/main` |
| Database schema | [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) |
| API specification | [openapi.json](openapi.json), [API.md](API.md) |
| Security and privacy design | [SECURITY_AND_PRIVACY.md](SECURITY_AND_PRIVACY.md) |
| Adaptive logic on the server | `SkillProgressCalculator`, same rules as the web and Flutter apps |

## How it was verified
Throwaway integration tests (deleted afterwards, not requested) ran the real Flyway migration on PostgreSQL 14 and exercised: registration and validation, case-insensitive email, login errors, lockout, token rotation and reuse revocation, consent gating, caregiver isolation (404 for another caregiver's child on read, update, delete, sync and progress), the 6-child limit, idempotent sync, order-independent skill results, rejection reasons, server-computed outcomes, cascade deletion of a child and of an account, curriculum caching (ETag and 304), per-IP rate limiting, JWT secret enforcement, security headers and CORS. All passed. Not covered: load, concurrency races, and a hosted environment.

One real defect was found this way and fixed: a column type mismatch between the migration and the entity, caught by schema validation.

## Decisions
1. **Same conventions as ServiceMarket:** package layers, Lombok, UUID ids, Flyway, `{success,data,timestamp}` envelope, JWT with refresh tokens. Differences: refresh tokens are opaque, hashed and rotating; no hard-coded secrets; `Instant` and `TIMESTAMPTZ` for times.
2. **Curriculum as a versioned JSON file** served by the API, not database tables. Specialists can review it in a diff. Content management tables come with the CMS.
3. **Attempts are an append-only log and skill state is derived.** This is the sync conflict strategy: no merge logic, no lost updates.
4. **The server computes outcomes**, so a modified client cannot invent progress.
5. **Consent is versioned** and gates child creation and sync.
6. **Hard deletes** by database cascade for children and accounts.
7. **Embedded PostgreSQL for tests** (no Docker needed on this machine).

## Alignment with the product specification

Checked against `ReadWrite_Kids_End_to_End_Product_Spec.pdf` (v1.0).

| Spec item | Status |
|---|---|
| Curriculum controlled for taught correspondences; no word building with untaught letters | Built into the skill map: decodable lists are validated against taught letters |
| Lesson template (objective, prerequisites, modelled, guided, independent, feedback, review, completion) | Documented in `SKILL_MAP.md` |
| Transparent rule-based adaptation, spaced review, no diagnosis | Same rules on server and both apps |
| Consent, caregiver-controlled profiles, deletion (FR-02, FR-15 deletion) | Built |
| Sync with server-side reconciliation, idempotent, preserves valid progress (section 16) | Built |
| Child-scoped access checks on every resource, rate limiting, payload validation (section 15) | Built |
| Child ids kept out of logs (section 15) | Done. Child ids still appear in authenticated URL paths, as in the spec's own endpoints |
| Account recovery (FR-01) | **Not built**: needs an email provider decision |
| Data export (FR-15) | **Not built** |
| Recommendations endpoint (FR-09), achievements, download manifests, subscription entitlements | **Not built**. Progress endpoint provides the data for recommendations |
| Finer-grained events (LessonStarted, HintUsed and so on) | Sync accepts one coarse `lesson_attempt` event with per-step counts. Finer events can be added without breaking it |
| Audit logging, admin console, content versioning workflow | **Not built** |
| Parent-facing mastery labels "emerging, developing, demonstrated" | Server uses `developing`, `consolidating`, `secure`. Labels need curriculum review before the dashboard ships |
| Nickname optional | Required today, so the app can greet the child. Easy to relax |

## Assumptions
- One caregiver account per household, up to 6 children. Change `MAX_CHILDREN_PER_CAREGIVER` if needed.
- Password-only sign-in for now. Email verification and reset need an email provider decision.
- The skill map is a proposal. Literacy specialist review is required before it drives what children see (questions are listed in the skill map document).
- Hosting, region and backup window are undecided. POPIA cross-border rules matter for the region choice.

## Risks and open items
| Item | Impact | Next action |
|---|---|---|
| Skill map not reviewed by a specialist | Wrong teaching order | Review with the questions in `SKILL_MAP.md` |
| Apps not connected yet | No real sync today | Milestone 3: Flutter and web sign-in, consent, outbox sync |
| No email verification or password reset | Account recovery impossible | Choose an email provider; add token tables |
| In-memory rate limiter | Weak with several instances | Gateway or shared store before scaling |
| No scheduled cleanup of expired refresh tokens | Table grows slowly | Add a scheduled job |
| Privacy notice text is a draft | Compliance | Legal review (POPIA) |
| No pen test, no load test | Unknown weaknesses | Before pilot |
| Dart clients must send UTC timestamps | Parse errors | Fix in client integration (`toUtc()`) |

## Next: Milestone 3 (suggested)
Connect the apps: caregiver sign-in and consent screens, child profiles from the server, outbox sync with retry, then the parent dashboard (progress, strengths, areas to practise, recommended next lesson) on top of `GET /api/children/{id}/progress`.
