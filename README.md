# ReadWrite Kids

A structured English literacy app for children aged about 3-9, starting with South African English. Audio-first, short sessions, positive feedback, no advertising and no open chat.

Status: the child app prototype (Milestone 1), the curriculum and backend (Milestone 2) and the connected Flutter app with a parent dashboard (Milestone 3) are built. Milestone 4 added password reset and connected the web app to the backend. Milestone 5 added email confirmation, several children per account, a data download, and encrypted local storage. Milestone 6 added the first six letter lessons (a s t p i n) in both apps, Milestone 7 the first reading (blending) lessons, Milestone 8 spelling, the letter pop game and recorded-voice support, and Milestone 9 letter set 2 (m d g o c k), a content check at backend startup and automated tests. See [docs/MILESTONE-1.md](docs/MILESTONE-1.md), [docs/MILESTONE-2.md](docs/MILESTONE-2.md), [docs/MILESTONE-3.md](docs/MILESTONE-3.md) and [docs/MILESTONE-4.md](docs/MILESTONE-4.md) [docs/MILESTONE-5.md](docs/MILESTONE-5.md) [docs/MILESTONE-6.md](docs/MILESTONE-6.md) [docs/MILESTONE-7.md](docs/MILESTONE-7.md) [docs/MILESTONE-8.md](docs/MILESTONE-8.md) and [docs/MILESTONE-9.md](docs/MILESTONE-9.md) for scope, decisions, assumptions and risks.

## Repository layout

Same shape as the ServiceMarket project.

| Folder | What it is |
|---|---|
| `src/`, `pom.xml` | Spring Boot API (PostgreSQL, Flyway). Caregiver auth, children, consent, curriculum, sync. |
| `web/` | Web app and PWA. React 18, TypeScript, Vite, Tailwind, Zustand, React Router. See [web/README.md](web/README.md). |
| `flutter_app/` | Mobile app for Android and iOS. Flutter, Riverpod, go_router. **A separate git repository** (as in ServiceMarket), ignored by this one. See [flutter_app/README.md](flutter_app/README.md). |
| `docs/` | Curriculum, API, schema, security and milestone documents. |

## Quick start

```bash
# Backend (needs Java 17+ and Maven)
# Easiest: a throwaway embedded PostgreSQL, no Docker or local database needed.
# Data is lost when it stops.
mvn spring-boot:test-run -Dspring-boot.run.main-class=za.co.readwritekids.DevServer
# Or use your own PostgreSQL 14+ (database readwrite_kids, role readwrite):
#   DATABASE_PASSWORD=<your local password> mvn spring-boot:run -Dspring-boot.run.profiles=dev
# Either way: http://localhost:8080, Swagger UI at /swagger-ui.html

# Web
cd web && npm install && npm run dev        # http://localhost:5173

# Mobile
export PATH="$HOME/development/flutter/bin:$PATH"
cd flutter_app && flutter pub get && flutter run
```

## Tests

```bash
mvn test                              # backend (curriculum check, scoring)
(cd web && npm test)                  # web app, including the parity snapshot
(cd flutter_app && flutter test)      # Flutter app, including the same snapshot
(cd web && npm run parity:update)     # after the same change in BOTH apps: rewrite both snapshots
(cd web && npm run audio:script)      # after changing spoken lines: rewrite docs/audio/
```

The two apps share a committed snapshot of all lesson content and rules (`lesson-content.json`, one copy in each repository). Each app's tests fail if its content differs from it. See [docs/MILESTONE-9.md](docs/MILESTONE-9.md).

## Backend configuration
For local development, put your passwords in `config/application-dev.yml` (ignored by git, not packaged) and run with the `dev` profile. No environment variables are needed then. See [config/README.md](config/README.md). In other environments, use the variables below.


| Variable | Purpose |
|---|---|
| `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD` | PostgreSQL connection |
| `JWT_SECRET` | Token signing key, 32+ characters. **Required** outside the dev profile |
| `CORS_ALLOWED_ORIGINS` | Comma-separated web origins |
| `CONSENT_VERSION` | Privacy notice version caregivers must accept |
| `APP_WEB_BASE_URL` | Web app address used in password reset links |
| `MAIL_HOST`, `MAIL_PORT` (587), `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM` | SMTP for password reset and email confirmation. Same names as the ServiceMarket service. Amazon SES SMTP works. Without `MAIL_HOST` the dev profile logs the links |
| `MAIL_TRUST_HOST` | Only if the mail server's certificate does not match its host name. Normally empty |
| `VERIFICATION_TOKEN_HOURS` | Email confirmation link lifetime, default 48 |
| `RESET_TOKEN_MINUTES` | Reset link lifetime, default 60 |
| `TRUST_FORWARD_HEADERS` | `true` only behind a trusted reverse proxy |

Never commit real secrets. See [docs/SECURITY_AND_PRIVACY.md](docs/SECURITY_AND_PRIVACY.md).

## Documents

| Document | What it covers |
|---|---|
| [docs/curriculum/SKILL_MAP.md](docs/curriculum/SKILL_MAP.md) | Skill map, stages, lesson template, adaptation rules, questions for the literacy specialist |
| [docs/API.md](docs/API.md), [docs/openapi.json](docs/openapi.json) | API conventions, sync protocol, full spec |
| [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) | Tables and what is deliberately not stored |
| [docs/SECURITY_AND_PRIVACY.md](docs/SECURITY_AND_PRIVACY.md) | Auth, authorization, consent, deletion, known gaps |

## Content and safety

Lesson content is a draft and has not been reviewed by a literacy specialist. Audio uses device text-to-speech until recorded South African English audio exists. The Flutter app saves the child's profile and results to the caregiver's account; the web app still keeps everything in the browser.
