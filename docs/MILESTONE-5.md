# Milestone 5: email confirmation, several children, data download, encrypted local storage

## What was built
- **Email configuration:** the backend now reads the same variable names as the ServiceMarket service: `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM`. SMTP is used when `MAIL_HOST` is set. Otherwise dev and test log the links. Credentials were not copied into the repository (see Assumptions).
- **Email confirmation:** link emailed at registration (`/verify-email?token=`), single use, 48 hours, resend limited to once per 2 minutes. `emailVerified` is on the account. A reset link also confirms the address. The web app has a confirmation page and a card in the grown-ups area. The Flutter app has the card (the link opens the web app). Confirming never blocks learning.
- **Several children:** a picker on the Me tab and in the grown-ups area, and "Add another child" (up to 6). Results are queued per child and upload to that child's profile. Children already on the device switch without a connection. Deleting a child moves on to the next one.
- **Data download:** `GET /api/account/export`. The web app downloads a file. The Flutter app uses the system share sheet.
- **Encrypted local storage:** AES-256-GCM on both apps. Mobile key in the Android Keystore or iOS Keychain. Web key is non-extractable in IndexedDB. Older unencrypted data is read once and re-saved encrypted.
- **Literacy review pack:** [curriculum/LITERACY_REVIEW_PACK.md](curriculum/LITERACY_REVIEW_PACK.md), with the decisions needed, the wording to check, and a sign-off table.

## How it was checked
All with throwaway tests that were deleted afterwards, against the running backend with embedded PostgreSQL.
- Backend (curl): registration emails a link, resend gap, bad and reused tokens rejected, address confirmed, `emailVerified` flips, reset confirms an unconfirmed address, export holds the right data and has the no-store header, export without sign-in is 401.
- Web: register, confirm through the page with the token from the dev log, two children created and switched, results for both uploaded to the right profiles and confirmed on the server, grown-ups page shows the picker, add and download controls, add-child page reachable while set up, export holds both children, sign out then in restores both, deleting the active child moves to the other, account deletion. Encryption: round trip, stored value contains no readable text, key is non-extractable, older plain data is read, wrong key and tampered data are discarded, last write wins.
- Flutter: the same multi-child flow against the backend through the real controllers (with fake token storage and audio), plus encryption: round trip, nothing readable in preferences, older plain data, wrong key, and no plaintext written if the keystore fails.
- `npm run lint`, `npm run build` (service worker builds), `flutter analyze` (no issues) and `flutter build apk --debug` all pass.

## Not checked
- **Real email delivery.** The SMTP path compiles and is wired to the new variables but no message was sent. Test it by setting `MAIL_*` and registering.
- Screens were not clicked through on a device or in a real browser. Tests drove the real pages in jsdom and the Flutter controllers, not widgets.
- The Flutter share sheet and the web file download were not run.
- The Android Keystore and browser IndexedDB key storage were not run (tests use an in-memory key).
- iOS was not built.
- **The literacy review has not happened.** The pack is ready to send, but the content stays a draft until a qualified specialist signs it off.

## Assumptions
- **Mail settings:** you asked to reuse the ServiceMarket mail settings. I reused the variable names only. That file holds a real mail password and server defaults, and copying them into this repository would break the no-secrets rule. To send from ReadWrite Kids today, start the backend with the same environment variables ServiceMarket uses (`MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`) and set `MAIL_FROM` to an address you are allowed to send as. If that server's certificate does not match its host name, also set `MAIL_TRUST_HOST`. Switching to a ReadWrite Kids mailbox later means changing values, not code.
- Email confirmation is a nudge, not a gate.
- Anyone using the child picker can switch children without the parent gate. The picker only shows nicknames and avatars. Adding a child needs the grown-ups area.
- On the web, where Web Crypto is unavailable (plain http on a non-local address) the cache is stored unencrypted rather than failing.

## Known limits
- A lesson finished while an upload is already running is uploaded on the next trigger (next lesson, app resume, reconnect or "Sync now"), not immediately.
- Another tab or device that deletes a child only shows up here after the next sign-in or sync.
- The export is one JSON file.

## Open items
| Item | Next action |
|---|---|
| Literacy specialist review | Send `curriculum/LITERACY_REVIEW_PACK.md` and the skill map |
| Real SMTP test | Set `MAIL_*`, register, check the inbox and spam folder |
| ReadWrite Kids mailbox and sending domain (SPF, DKIM) | Set up, then change `MAIL_*` and `MAIL_FROM` |
| Legal review of the privacy notice (POPIA) | Before real data |
| Recorded en-ZA voice | After the review answers the sound questions |
| Rate limiter, token clean-up job, suspension checks | See known gaps in `SECURITY_AND_PRIVACY.md` |
| More lessons | The map has 153 skills. One lesson exists |
