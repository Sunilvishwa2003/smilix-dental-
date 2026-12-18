# MongoDB schema

| Collection | Key fields / rules |
|---|---|
| `admins` | Unique email, bcrypt password hash |
| `treatments` | Unique slug, active flag, description, benefits, process and FAQs |
| `doctors` | Profile data, sample label, approval and active flags, available weekdays |
| `appointments` | Unique reference; patient contact, treatment, optional doctor, date/time, status/history, consent boolean and consent timestamp |
| `appointmentslots` | Unique date/time model reserved for future availability management |
| `contactenquiries` | Name, email, optional phone and message |
| `testimonials` | Quote, attribution, verified/active flags |
| `galleries` | Category, image and approval flag |
| `clinicsettings` | Singleton key, business details, weekdays, slots and approval flag |
| `sitesettings` | Singleton key, local desktop/mobile hero asset paths, homepage SEO fields and independent publication approval |
| `auditlogs` | Actor, action, appointment and timestamp |

`appointments` has a unique partial `{date,time}` index for pending and confirmed requests, enforced by MongoDB during concurrent writes. It currently limits the whole clinic to one active booking per time slot. This conservative rule should be replaced with approved capacity and clinician availability rules. All primary records use timestamps except the audit log, which has an explicit event time.


## Private booking acknowledgement / embedded outbox

The appointment save includes queued state atomically. acknowledgement contains status (not-configured/queued/preparing/sending/retry/provider-accepted/permanent-failure/exhausted/unverified), attempts, nextAttemptAt, leaseToken/leaseUntil, attemptedAt/finishedAt and lastOutcome (safe category). A status/nextAttemptAt index supports worker polling. No raw provider response, SMTP credential or delivered claim is stored. Atomic conditional claims, token fencing and a three-attempt cap protect against concurrent/duplicate processing. Stale sending is quarantined as unverified; stale preparation can recover safely. Legacy/manual records without outbox state are not backfilled. Public receipts remain four fields; status metrics are protected/aggregate only. See SMTP_NOTIFICATION_RUNBOOK.md.

Appointment and ContactEnquiry optionally store submissionKey (UUIDv4) and submissionHash (SHA-256 of validated payload), with a unique partial index only on string keys. This supports response-loss replay without duplicate persistence; legacy records without keys remain valid. No TTL/patient deletion was introduced.
