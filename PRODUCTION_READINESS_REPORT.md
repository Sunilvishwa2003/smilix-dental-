# Production readiness report

**Decision:** NOT READY FOR PUBLIC DEPLOYMENT. Keep the application local until client approval and all P1 release gates below are met. No public deployment was attempted.

## Readiness gates

| Gate | Status | Evidence / reason | Required before release |
|---|---|---|---|
| Build and type safety | PASS locally | API/web TypeScript checks and production build passed | Repeat in release CI with pinned environment |
| Automated and API integration tests | PASS locally | Validation test and `scripts/integration.mjs` passed against development DB | Run in isolated staging DB and add browser error/edge coverage |
| Appointment uniqueness and persistence | PASS locally | Concurrent same-slot request yields one create and one conflict; Mongo record and lifecycle tested | Confirm unique index and transaction/atomic behavior on production topology |
| Privacy consent | PASS locally | Public booking rejects missing consent and records acceptance time; admin-created booking defaults false | Client/legal approval of final privacy notice and retention policy |
| Admin authorization | PASS locally / partial UI | Protected API returns 401 without authentication; disposable admin signed in and out through browser; after sign-out `/api/auth/me` returned 401; API integration covers protected endpoints | Verify session expiry, role boundaries and full authenticated flows in staging |
| Public disclosure controls | PASS locally | Public doctor directory and clinic settings return no unapproved data | Obtain approval for each fact before publishing; review all CMS publish paths |
| Homepage settings and media library | PASS locally / partial production scope | Isolated compatibility test verified local WebP/GLB preview, privacy, Mongo metadata, approval delivery, local-record retrieval with Cloudinary selected, reference-protected deletion and cleanup. Legacy sparse compound index migration passed in the disposable database. | No Cloudinary credentials were present, so provider round-trip and remote orphan dry-run remain blocked; full hero/treatment replacement and client approval remain required |
| Secrets and history | PARTIAL | Full `npm audit` reports 0 vulnerabilities. Populated Cloudinary fields found in `.env.example` were immediately blanked; no values were echoed in the report. | Rotate those values if real; no Git history exists here to check whether they were committed; run scanner in source repo |
| CORS, rate limiting, cookies, proxy | PARTIAL | Exact Origin checked for mutations; Helmet/Next headers observed locally; secure production cookie and bounded proxy config remain | Verify actual domain topology, HTTPS, proxy hop count, session expiry and deployed CSRF behavior |
| Input/security hardening | PARTIAL | Integration rejected missing/foreign Origin and NoSQL-shaped slug input; Zod validation, rate limiting and admin authorization exercised | Brute-force/load test, stored XSS, enumeration and deeper abuse testing remain |
| Production MongoDB and backups | BLOCKED | Only local development DB used | Configure separate production DB, least privilege, backups and successful restore drill |
| SMTP | BLOCKED | Optional integration not configured/tested | Set provider credentials, verify delivery, failure handling and patient-safe templates |
| Clinic/doctor/treatment approvals | BLOCKED | Public settings and clinician profiles withheld; clinical review pending | Client-approved hours/address/contacts, approved clinicians and qualifications, medically reviewed content |
| Media and consent | BLOCKED | Approved gallery/testimonial/before-after assets absent | Secure usage rights and consent for every photo/testimonial |
| Accessibility | PARTIAL | Appointment dialog keyboard handling, CMS tab navigation and keyboard-focusable horizontally scrolling table tested; semantic form labels and hotspot ARIA present | Complete screen-reader, focus-order, contrast and error-announcement checks |
| Responsive | PARTIAL | Home page checked at 320/375/390/768/1024/1440/1920 CSS viewport widths with no horizontal overflow; prior representative route and dashboard checks remain | Test all public/admin routes and CMS/dialog/calendar states at each target width and on real devices |
| Lighthouse/performance | BLOCKED | Local warm development sample: navigation load 709 ms, DOMContentLoaded 407 ms, health API 42 ms; Lighthouse runner remains unavailable | Run Lighthouse/Web Vitals in staging desktop/mobile; collect cold route and API distributions; set model/image budgets |
| Browser coverage | PARTIAL | All eight treatment pages loaded mapped GLBs; reduced-motion fallbacks, representative 390/768/1440px layouts, hotspot, home hover and authenticated media upload/approval/removal were exercised; prior appointment/admin browser flows remain recorded | Drag/touch coverage, forced WebGL failure, every CMS CRUD path, booking failure states, all-width admin forms and real-device review remain |
| Deployment | NOT APPROVED | User explicitly says do not deploy before approvals/security checks | Complete gates and obtain client approval; then stage first, review, and deploy only with authorization |

## Local verification record

On 12 December 2026, API/web typecheck passed, four unit tests passed, API/MongoDB integration passed, and the production build generated 14 routes. Authenticated Playwright uploaded/removed a local private media draft, created/removed an inactive treatment fixture, verified logout denial, and checked home overflow at seven viewport widths. Full dependency audit found 0 vulnerabilities. See `TESTING_REPORT.md` for evidence and `MASTER_FEATURE_CHECKLIST.md` for per-feature status; 51/93 requirements remain VERIFIED (54.8%) because Cloudinary production acceptance and other release criteria remain incomplete.

Local timing samples include a warm hero navigation and are not production guarantees. Lighthouse was unavailable; production database, durable media storage, restore, real SMTP delivery, penetration testing, real-device GPU behavior and client/medical approval remain release gates.

## Current implementation position — 12 December 2026

Cloudinary credentials were absent from process variables and `apps/api/.env`. `.env.example` contained populated credential fields; they were scrubbed without use and should be rotated if genuine. The development DB had zero media-library records to migrate before this test; fifteen GLBs and fifteen WebP fallbacks are frontend-bundled assets. The isolated mixed-provider regression passed; its database and local files were removed. The remote reconciliation dry-run stopped at the credential guard, so the orphan count is unknown. Do not count Cloudinary as production-verified until uploads, private preview, approved delivery, deletion and orphan reconciliation pass against the dedicated test folder. No service was created or deployed; production DB/SMTP/backup credentials remain absent. Verified total remains **51/93 (54.8%)**.

## Release blockers

1. Client approval of clinic facts, clinicians/credentials, clinical copy, privacy/consent wording and media.
2. Production/staging infrastructure, secret review, HTTPS/proxy validation, backups and restore test.
3. Authenticated admin browser and complete responsive/accessibility/error-state coverage.
4. Obtain clinical/client review for the fifteen Blender illustrations and banner. Test durable storage, full model/hero replacement and responsive previews in staging; measure real-device performance.
5. Complete Lighthouse and real-device performance checks; current fresh browser checks show no persistent console or asset-loading failures.
