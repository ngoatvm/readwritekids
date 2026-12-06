# Security and Privacy Design (backend, Milestone 2)

Status: first implementation. Needs an independent security review and legal review (POPIA) before real children's data is stored.

## Principles
- Collect the minimum: a caregiver email and a child's nickname, avatar, age band and lesson results.
- The caregiver controls the child's data: consent first, delete any time.
- No advertising, no third-party analytics, no chat, no public profiles, no open links.
- Fail safe: when unsure, deny.

## Authentication
- Caregivers sign in with email and password. Passwords are 10 to 72 characters and stored as BCrypt (cost 12). The 72-character cap avoids BCrypt's silent truncation.
- **Access token:** JWT (HS256), 15 minutes, contains only caregiver id and role.
- **Refresh token:** 256-bit random opaque value, 30 days, stored only as a SHA-256 hash, rotated on every use. Presenting an already-rotated token is treated as theft and revokes that whole session family.
- **Brute force:** 5 failed logins lock the account for 15 minutes. Per-IP rate limit (default 20 per minute) on register, login, refresh and delete-account. Login takes about the same time for unknown emails (dummy hash comparison).
- **Messages:** login errors never say whether the email exists. (Registration does return "email taken", a deliberate usability trade-off protected by the rate limit.)
- **Secrets:** `JWT_SECRET` (32+ characters) is required outside dev and test and the app refuses to start without it. No secrets are in the repository. Database credentials come from environment variables.

## Authorization
- Every child endpoint resolves the child through `(childId, caregiverId)`. Someone else's child returns 404, the same as a missing one, so ids cannot be probed.
- Roles `CONTENT_ADMIN` and `PLATFORM_ADMIN` exist in the schema and tokens. No admin endpoints exist yet.
- Spring Security denies everything not explicitly allowed.

## Consent and deletion
- A caregiver must accept the current privacy-notice version before children can be created or progress synced. Changing `app.consent.current-version` forces re-acceptance.
- Revoking consent blocks new data. The apps should then offer deletion.
- `DELETE /api/children/{id}` removes the child and all progress immediately. `POST /api/auth/delete-account` (password required) removes the account and everything under it. Both are hard deletes through database cascades, with no soft-delete copy.
- Retention: data is kept while the account exists. Backups must expire within a documented window (to be set, suggest 35 days).

## Transport and web hardening
- Stateless API, bearer tokens only, no cookies, so CSRF protection is not needed.
- CORS limited to configured origins; headers limited to Authorization, Content-Type, Accept.
- Responses carry `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer` and no-cache headers.
- All input is validated at the edge with Bean Validation. All database access is through JPA with bound parameters. Error responses never include stack traces or internals.
- TLS must be terminated in front of the app (load balancer or reverse proxy). Set `TRUST_FORWARD_HEADERS=true` only behind such a proxy.

## Logging
Logs may contain caregiver ids and counts. They never contain emails, passwords, tokens, nicknames or child ids, as the product spec requires. Child ids do appear in authenticated API paths (as in the spec's own endpoint list), so request logging at the proxy or gateway must not record URLs for `/api/children/**` or must hash them.

## Password reset
- `POST /api/auth/forgot-password` always answers 200, so it cannot be used to find out which emails have accounts. It sends at most one email per account every 2 minutes and is rate limited.
- The emailed link holds a random token. Only its SHA-256 hash is stored. A token works once, expires after `RESET_TOKEN_MINUTES` (default 60) and is replaced when a newer link is requested.
- Emails are branded HTML (`util/EmailTemplate`, modelled on ServiceMarket's) with a plain-text version in the same message. Every value placed in the HTML is escaped.
- Resetting clears any login lockout and revokes every refresh token, so all devices must sign in again.
- Email is sent over SMTP with STARTTLS and normal certificate checks (`MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM`, the same names as ServiceMarket). Set `MAIL_TRUST_HOST` only if the mail server's certificate does not match its name. Amazon SES SMTP works. Links point to `APP_WEB_BASE_URL/reset-password?token=`. Without SMTP settings the link is logged in dev and test only, never in production.

## Email confirmation
- Registration emails a link to `APP_WEB_BASE_URL/verify-email?token=`. Only the token's SHA-256 hash is stored. A link works once and expires after `VERIFICATION_TOKEN_HOURS` (default 48). Asking again replaces the older link, at most once every 2 minutes.
- Confirming never blocks learning or sign-in. It exists so a mistyped address cannot lock a family out of password reset. Using a password reset link also confirms the address.

## Data download (right of access)
- `GET /api/account/export` returns the account, consents, children, lesson results and skill states as JSON, with `Cache-Control: no-store`. It never includes the password hash or any token. It is limited to the signed-in caregiver's own data.
- The file holds the caregiver's email and the children's nicknames and results. The apps tell the caregiver to keep it private. The mobile app hands it to the system share sheet, so the caregiver chooses where it goes.

## Local data encryption
- Both apps encrypt the cached child profile, results and unsent upload queue with AES-256-GCM before saving.
- **Mobile:** the key is created on the device and kept in the Android Keystore or iOS Keychain. If the key cannot be read or created, nothing readable is written and the next sign-in restores what the server has.
- **Web:** the key is a non-extractable Web Crypto key kept in IndexedDB, so a copy of the browser's files does not give the key bytes. Web Crypto needs https or localhost. Where it is missing, data is stored unencrypted and learning still works.
- This protects against copied files, backups and other people reading the device's storage. It does not protect against code running inside the app or page (on the web, a cross-site scripting bug could ask the browser to decrypt), so the Content-Security-Policy still matters.
- If the key is lost the cache is discarded, not repaired. Anything not yet uploaded is lost, which is why sign-out warns about unsent results.

## Web client
- Tokens are in `localStorage` (`auth-tokens`) so several tabs share one session. Any script running on the page can read them, so a cross-site scripting bug would expose a session. Keep a strict Content-Security-Policy, add no third-party scripts, and consider an HttpOnly-cookie session before launch.
- Refresh calls are serialised across tabs with the Web Locks API where available.
- Signing out, or a different caregiver signing in, removes the child's data from the browser. Results not yet uploaded are lost.

## Mobile client (Flutter)
- Access and refresh tokens are kept in the Android Keystore or iOS Keychain, never in plain preferences.
- Refresh calls are serialised so the server's reuse detection is not triggered by the app itself.
- The child's cached profile and results are encrypted (see Local data encryption).
- Signing out, or a different caregiver signing in, removes the previous child's data from the device. Results not yet uploaded are lost, and the sign-out dialog warns about them.
- Debug builds allow plain HTTP to the local backend only. Release builds are HTTPS only.

## Known gaps (to do before launch)
1. The data download is one JSON file. A friendlier format, and emailing a copy, are not built.
2. The rate limiter is in memory and per instance. Use a shared store or the gateway when running several instances. It uses fixed one-minute windows, so a burst can reach about twice the limit at a window edge.
3. Suspension is checked at login and refresh, not on every request. Access tokens live 15 minutes at most.
4. Two simultaneous refreshes with the same token will revoke the session. Clients must serialise refresh calls.
5. Expired refresh tokens are not yet purged on a schedule.
6. Encryption at rest relies on the database and disk configuration. Confirm in the hosting setup.
7. No audit log, no admin endpoints, no MFA for staff roles.
8. Penetration test and POPIA review (including a registered information officer and operator agreements) are outstanding.
