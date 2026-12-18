# API reference

Base URL: `http://localhost:4000`. JSON request bodies. Failed requests return `{ "error": "..." }`. Dates are `YYYY-MM-DD`; slots are `HH:mm` in Asia/Kolkata. Active slot conflicts return HTTP 409.

## Public

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Database health |
| GET | `/api/treatments`, `/api/treatments/:slug` | Active treatment content |
| GET | `/api/doctors`, `/api/doctors/:id` | Active, individually approved non-sample clinician profiles only |
| GET | `/api/appointments/availability?date=YYYY-MM-DD` | Future untaken slots |
| GET | `/api/gallery`, `/api/testimonials` | Approved images and verified active testimonials |
| POST | `/api/appointments` | Pending request and reference |
| POST | `/api/contact` | Contact enquiry |
| GET | `/api/clinic-settings` | Approved clinic details only |
| GET | `/api/site-settings` | Approved homepage hero images and SEO metadata only |

Booking body: `patientName`, `phone`, `email`, `treatment` (Mongo ID), optional `doctor` (Mongo ID), `date`, `time`, optional `message`, and required `privacyConsent: true`. The API stores the consent timestamp. Response contains reference, date, time and pending status; no patient details are returned to the public client. Staff-created bookings do not claim patient consent and default to false.

## Staff

Login: `POST /api/auth/login` with email and password. It sets an HTTP-only cookie. `GET /api/auth/me` checks the session; `POST /api/auth/logout` clears it. `/api/admin/*` requires the cookie.

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/admin/dashboard` | Counts and recent bookings |
| GET | `/api/admin/appointments` | Paginated list; `search`, `date`, `status`, `treatment`, `doctor`, `page` |
| GET | `/api/admin/appointments/calendar?month=YYYY-MM` | Monthly bookings |
| GET | `/api/admin/appointments/:id` | Booking detail/history |
| POST | `/api/admin/appointments` | Confirmed manual booking |
| PATCH | `/api/admin/appointments/:id` | Reschedule with date and time |
| PATCH | `/api/admin/appointments/:id/status` | Set pending, confirmed, completed or cancelled |
| GET/POST/PATCH | `/api/admin/treatments[/:id]` | Content management; optional `image` must be a local `/assets/<filename>.png|jpg|jpeg|webp` path |
| GET/POST/PATCH | `/api/admin/doctors[/:id]` | Profile management |
| GET/PATCH | `/api/admin/clinic-settings` | Verified business details |
| GET/PATCH | `/api/admin/site-settings` | Desktop/mobile hero asset paths and homepage SEO; private until approved |
| GET/POST/PATCH | `/api/admin/gallery[/:id]` | Image management |
| GET/POST/PATCH | `/api/admin/testimonials[/:id]` | Testimonial management |
| GET | `/api/admin/contact` | Enquiries |

Protected writes require a matching `Origin` header when supplied. CORS allows the configured web origin. The auth cookie is `HttpOnly`; production uses `Secure` and `SameSite=None` so a separately hosted web client can send credentials. A Postman collection is in `postman/Smilix.postman_collection.json`.

Clinic settings can define `availableDays` (0=Sunday through 6=Saturday) and `slots` (`HH:mm` strings). Doctor profiles can define their own `availableDays` and remain private until approved and marked non-sample. Production booking is blocked until the clinic schedule is approved. SMTP acknowledgement is attempted only with complete SMTP configuration, after the saved receipt response; acceptance is not delivery. See SMTP_NOTIFICATION_RUNBOOK.md.

Site settings and treatment images only accept local `/assets/...` PNG, JPG/JPEG or WebP paths, not arbitrary remote URLs. The homepage uses the bundled Smilix banner unless an admin-published site setting overrides it. Treatment images appear on public cards and detail pages; the bundled molar remains the fallback. Upload and media-library endpoints are not implemented yet.


## Booking receipt and health readiness clarification

POST /api/appointments still returns HTTP 201 with reference, date, time and pending status after persistence. An independent durable worker processes the saved outbox; failure cannot undo the booking or cause the endpoint to return a false failed submission. The receipt makes no email-delivery claim. GET /api/health adds bookingNotifications: configured or disabled; this reports configuration only, not provider acceptance/delivery. HTTP health remains 200 for a connected database and 503 otherwise. Production configuration is validated before connecting/listening; see DEPLOYMENT_CONFIGURATION.md.


Authenticated GET /api/admin/notifications/status returns aggregate queue counts, due/stale and oldestDueAt, never patient details, tokens or raw SMTP responses. It does not provide a resend action or verified-delivery claim. See SMTP_NOTIFICATION_RUNBOOK.md for bounded retries, leases, ambiguous outcomes and independent worker configuration.

## Free internship submission recovery

Public appointment/contact POST accepts optional Idempotency-Key (UUIDv4). Official forms keep a key per unchanged payload in memory; same key/payload returns the saved 201 receipt, changed payload returns 409. Partial unique submissionKey indexes protect concurrent retries without requiring keys for legacy clients. Booking response shape stays reference/date/time/status. No patient data or keys are written to localStorage/logs. BOOKING_EMAIL_ENABLED=false creates no queued notification and needs no SMTP; frontend gateway preserves existing auth/Origin checks.
