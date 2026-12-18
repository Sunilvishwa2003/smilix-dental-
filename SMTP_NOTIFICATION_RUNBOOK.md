# Booking notification outbox and worker

The prior post-response promise was not restart-safe: saved queued/sending metadata had no resuming processor. It is replaced by an embedded durable outbox and a separate polling worker. No SMTP work runs in the HTTP request or its continuation. The pending appointment and queued state are ONE MongoDB document write, so there is no separate booking/outbox insert gap.

## Hosting and activation

The prepared render.yaml contains API, web and an independent worker service. Render documents continuous queue-polling [background workers](https://render.com/docs/background-workers) and [deployment shutdown signals](https://render.com/docs/deploys#graceful-shutdown). Post-response work is not durable across process replacement. The worker handles SIGTERM/SIGINT by finishing its current attempt and stopping claims; template shutdown allowance is 90s. Abrupt termination is handled by persisted states/leases, not an assumption that the host preserves promises. Actual staging host shutdown behavior is still untested.

API queue activation is BOOKING_EMAIL_ENABLED. Default legacy behavior infers activation from complete SMTP configuration only when the flag is absent; the prepared template explicitly leaves it disabled. API no longer needs SMTP credentials to enqueue when explicitly enabled. Worker startup requires only NODE_ENV, MONGODB_URI and complete SMTP_HOST/SMTP_PORT/SMTP_FROM/SMTP_USER/SMTP_PASSWORD, with production database/TLS validation. API and worker use the SAME database with appropriate separate users. Worker needs no public listener, JWT or Cloudinary secret.

Run `npm.cmd run build -w apps/api`, then `npm.cmd run notifications:work -w apps/api` only with the intended isolated/authorized worker environment. Starting a worker polls eligible queued records in its database; it can send to their recipients. Never start against development/restored/real data with live SMTP merely to test. Disable queue activation and STOP workers on restored data until reconciliation. See OWNER_ACTION_CHECKLIST.md before activation. No worker was started against the normal development or production database in this pass.

## Processing contract

| State | Meaning / recovery |
|---|---|
| not-configured | Queue disabled when request was created. Enabling SMTP does not automatically backfill historical requests. |
| queued / retry | Eligible now or at nextAttemptAt. Survives API/worker restart. Automatic retry only for definite 4xx SMTP rejection or provably pre-connection DNS/refusal failures. |
| preparing | Atomically claimed, attempts incremented, random lease token and 120s lease. Expired pre-send claim can be reclaimed; old token is fenced before sending. |
| sending | Persisted before calling SMTP. Attempt has a 45s overall abort plus bounded transport timeouts. Expired/missing lease becomes unverified, never automatically replayed. |
| provider-accepted | SMTP accepted the recipient/message. Not inbox delivery, appointment confirmation or clinical approval. Stable Message-ID assists private reconciliation; it is NOT provider idempotency. |
| permanent-failure | Definite 5xx rejection, including permanent auth/recipient errors. No automatic retry. |
| exhausted | Three claim/attempt maximum reached. No fourth attempt; investigate rather than rebook. |
| unverified | Ambiguous network/DATA interruption or uncertain state write. Message may have arrived. Surface to operator; no automatic resend. |

Retry backoff is 30s then 60s; maximum three claims includes interrupted preparing claims. Two workers use a conditional atomic claim and token-fenced updates; only the current preparer can start SMTP. A dead sending worker does not cause another worker to send blindly. Late known acceptance can resolve its same-token unverified state. Exactly-once external SMTP delivery cannot be guaranteed across an ambiguous acceptance/DB-write crash; this implementation deliberately requires provider reconciliation for that case rather than risk duplicates.

Private acknowledgement fields: status, attempts, nextAttemptAt, leaseToken, leaseUntil, attemptedAt, finishedAt and lastOutcome (safe category only). Public booking receipt remains reference/date/time/pending status. Protected GET /api/admin/notifications/status returns aggregate state counts, due/stale counts, oldestDueAt and deliveryVerified=false, with no names, recipients, messages, secrets or references. API health describes queue configuration, NOT worker health. Monitor host worker status and aging due/unverified/exhausted/permanent work; owner must choose alert routing/thresholds.

## Safe content and provider semantics

Plain-text educational receipt includes reference and requested Asia/Kolkata date/time. It describes pending state AT SUBMISSION; later clinic confirmation/cancellation takes precedence. It excludes patient name/phone, optional message, treatment/doctor, HTML, attachments and external file/URL loading. TLS required (implicit on 465, STARTTLS otherwise), no disabled certificate verification, finite DNS/connect/greeting/socket timeouts and no SMTP debug/body logs. Loopback plaintext and fast timing exist only for explicit local test capture; production rejects them.

No delivered state exists without separate inbox/event evidence. Do not create another booking to retry mail. No bulk resend or unauthenticated queue-control endpoint is provided. Before a manual resend, resolve provider acceptance/bounces privately and obtain appropriate staff authorization; preserve the original booking and audit the decision.

## Actual local evidence and live gate

`scripts/outbox-regressions.mjs` uses a unique local database, separate API/worker processes and a loopback SMTP capture that NEVER forwards mail. It verifies receipt/queue survives API shutdown, expired preparation recovery, two transient rejections then acceptance, three-attempt exhaustion, permanent rejection once, competing workers once, hard crash after DATA -> visible unverified without resend, protected patient-free status and cleanup. Fast poll/backoff is allowed only in local capture tests; production defaults are unchanged. `scripts/notification-regressions.mjs` also now runs a separate worker and verifies delayed acceptance/rejected mail preserve the saved receipt and duplicate-booking protection.

Live runner `node scripts/notification-regressions.mjs --live` requires complete provider credentials AND explicitly designated SMTP_TEST_RECIPIENT before any send. Current missing inputs are SMTP_HOST, SMTP_FROM, SMTP_USER, SMTP_PASSWORD and SMTP_TEST_RECIPIENT. No external email sent. Provider acceptance and actual receipt must be recorded separately. BK-10 stays PARTIAL and OPS-09 BLOCKED.

Staging procedure: STAGING_SMOKE_TEST.md. Inputs: OWNER_ACTION_CHECKLIST.md. Current local evidence does not verify the real host plan, network, alerting, provider account or human review.
