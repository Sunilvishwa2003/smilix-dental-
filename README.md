# Smilix Dental Multispeciality Hospital

**Requested Vercel single-project alternative (pending confirmation):** see VERCEL_SERVICES_GUIDE.md and root vercel.json. Two services, one domain, web-to-api runtime binding; no worker/email. Hobby eligibility and hosted verification remain open. Existing Netlify/Render free profile is retained separately.

**Current budget: INR 0 internship demo.** Default: Netlify Free frontend + one Render Free API + Atlas Free + Cloudinary Free, no email/worker or paid resources. See [FREE_DEPLOYMENT_GUIDE.md](FREE_DEPLOYMENT_GUIDE.md). Nothing is deployed.

For the retained, mail-disabled local demonstration on **localhost:3010** using a separate database, see [LOCAL_DEMO.md](LOCAL_DEMO.md). The normal development preview stays on 3000/4000.
Next.js public site and staff dashboard with an Express/MongoDB API. **69 VERIFIED / 13 PARTIAL / 11 BLOCKED out of 93. Not ready for public patient traffic.** Clinic facts, clinical content, real media and deployment require approval. Treatment cards and all eight treatment detail pages use static educational images; the homepage hero is unchanged.

## Local setup

1. Install Node.js 24+ and a local MongoDB service. From the repository root, run `npm.cmd ci` (use `npm` on shells without Windows execution-policy restrictions).
2. Copy the API fields from `.env.example` into ignored `apps/api/.env`. Set the local URI to `mongodb://127.0.0.1:27017/smilix_development`, generate a private random JWT secret of at least 32 characters, and privately choose the local administrator email and password. No default credentials are supplied. Do not commit or paste these values.
3. Copy only public frontend settings into ignored `apps/web/.env.local`: local API origin `http://localhost:4000`, local site origin `http://localhost:3000`, and `NEXT_PUBLIC_SITE_APPROVED=false`. Never give secrets a NEXT_PUBLIC_ name.
4. Run `npm.cmd run seed -w apps/api` only for local development. It creates eight active educational treatment records, five inactive service drafts and an unapproved sample clinician; the chosen administrator requires a 12+ character password. The seed only inserts the configured administrator when missing; reruns preserve its existing password. It rejects remote/production/demo targets. Do not use it on hosted/real data.
5. Run `npm.cmd run dev:local`. Open `http://localhost:3000`; API health is `http://localhost:4000/api/health`. This command explicitly selects local MongoDB/3000/4000 and reuses a healthy existing preview. Use `dev:configured` only when intentionally selecting the configured database.

Changing environment administrator fields does not reset an existing account. The local-only `npm.cmd run admin:reset-local` is a readiness check; `-- --apply` updates the single local account using private environment values and preserves its ID. It refuses ambiguous administrators. Hosted provisioning is a separate owner action, documented in DEPLOYMENT_CONFIGURATION.md.

## Checks and production-build validation

- `npm.cmd run typecheck` and `npm.cmd test` (API and public-config unit tests).
- `npm.cmd run build -w apps/api`, then `node scripts/system-integration.mjs` for the existing API integration suite in a disposable database. Prefer this safe wrapper to the development-targeted bare integration script.
- `node scripts/notification-regressions.mjs`: local capture-only SMTP success/delay/rejection tests; never forwards email.
- `node scripts/notification-regressions.mjs --live`: runs only if complete runtime SMTP settings AND SMTP_TEST_RECIPIENT explicitly designate a recipient. Otherwise records BLOCKED without sending. Provider acceptance is not inbox delivery.
- `node scripts/outbox-regressions.mjs`: restart, concurrent claims, bounded retry/exhaustion and ambiguous-SMTP crash tests; local capture only.
- `node scripts/security-rate-regressions.mjs`: bounded local login/contact/booking rate-limit enforcement with zero persisted records.
- `node scripts/backup-restore-drill.mjs`: synthetic local logical restore, no Atlas access; limitations are in BACKUP_RECOVERY_RUNBOOK.md.
- `node scripts/production-config-check.mjs`: negative configuration checks, a production frontend build with test-only HTTPS origins, and a values-redacted source/server-secret-canary scan. Output is temporary; not deployed.
- An ordinary `npm.cmd run build` now requires real non-local HTTPS NEXT_PUBLIC_API_URL and NEXT_PUBLIC_SITE_URL at web build time. Set only approved target configuration in an ignored production environment or CI secret settings. Use the isolated check above until URLs exist; do not bypass the guard or ship a localhost build.

Applicable previous asset/browser evidence is retained in TESTING_REPORT.md; rerun affected scenarios after changes. No lint script is configured. Local passes do not prove staging, real-device, screen-reader, clinical or owner acceptance.

## Content and notifications

All imported clinic contact information, hours, clinician identities/qualifications and media remain drafts until approved. Display hours are separate from bookable weekdays/slots; confirm Sunday availability with the client. Videos without a valid approved source/thumbnail are not playable. Generated imagery is educational and must not be presented as an actual facility photograph.

The screenshot importer is idempotent: `node scripts/import-screenshot-content.mjs` is a dry run; `--apply --database=smilix_development` writes private local drafts. It preserves approved content and booking schedules. Imported leadership is separate from clinicians. Test it using the disposable screenshot fixture, never production.

A successful booking immediately returns its pending reference. Email runs in an independent MongoDB-backed polling worker, with persisted leases, at most three safe attempts and bounded backoff/timeouts. Ambiguous outcomes are surfaced without automatic resend. SMTP failure does not remove the booking or change its reference. The receipt deliberately does not claim an email arrived. See SMTP_NOTIFICATION_RUNBOOK.md. For the INR 0 demo, keep BOOKING_EMAIL_ENABLED=false and run no worker. Worker activation is future, separately authorized scope; do not start it against real/restored data as a test.

## Submission and release

The configured Git remote is `https://github.com/Sunilvishwa2003/smilix-dental-.git`; visibility, pushed revision and reviewer access are not verified. There is no verified staging/production URL. Do not deploy or share credential-bearing history before the owner rotates/revokes exposed credentials and authorizes the necessary history cleanup.

Start with [OWNER_ACTION_CHECKLIST.md](OWNER_ACTION_CHECKLIST.md) and [STAGING_SMOKE_TEST.md](STAGING_SMOKE_TEST.md). Review [SUBMISSION_CHECKLIST.md](SUBMISSION_CHECKLIST.md), [MANUAL_REVIEW_CHECKLISTS.md](MANUAL_REVIEW_CHECKLISTS.md), [REMAINING_ACCEPTANCE_MATRIX.md](REMAINING_ACCEPTANCE_MATRIX.md), [DEPLOYMENT_CONFIGURATION.md](DEPLOYMENT_CONFIGURATION.md), [BACKUP_RECOVERY_RUNBOOK.md](BACKUP_RECOVERY_RUNBOOK.md), [MASTER_FEATURE_CHECKLIST.md](MASTER_FEATURE_CHECKLIST.md), [TESTING_REPORT.md](TESTING_REPORT.md) and [PRODUCTION_READINESS_REPORT.md](PRODUCTION_READINESS_REPORT.md). No passwords belong in screenshots, recordings, issue descriptions or submission documents.

Production launch audit and item-level gates: [PRODUCTION_LAUNCH_CHECKLIST.md](PRODUCTION_LAUNCH_CHECKLIST.md). Incident/release/rollback and unapproved retention-policy preparation: [OPERATIONS_RUNBOOK.md](OPERATIONS_RUNBOOK.md).

The previous paid staging proposal is rejected and archived. Current free-only commands, variables, eligibility, cold-start recovery and no-email behavior: [DEPLOYMENT_CONFIGURATION.md](DEPLOYMENT_CONFIGURATION.md). Nothing has been provisioned or deployed.
