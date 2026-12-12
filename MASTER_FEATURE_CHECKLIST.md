# Master feature checklist

**Audit date:** 12 December 2026. **Status key:** VERIFIED = directly exercised with passing evidence; PARTIAL = implementation exists but incomplete or verification is incomplete; NOT IMPLEMENTED = requirement absent; BLOCKED = client approval, credentials, external service, or unavailable tool is required. Completion counts VERIFIED only. The retained baseline is **51/93 (54.8%)**; this sprint adds implementation and evidence without upgrading any requirement whose full acceptance criteria remain unverified.

## Public pages and content (18/28 verified)

| ID | Feature | Status | Testing / evidence | Issue / required improvement | Priority |
|---|---|---|---|---|---|
| PUB-01 | Home route | VERIFIED | Playwright route/title | Content checklist below remains incomplete | P2 |
| PUB-02 | About route | VERIFIED | Playwright route/title | Approved clinic details withheld | P2 |
| PUB-03 | Treatment listing route | VERIFIED | Playwright route/title | Verify content completeness and medical review | P2 |
| PUB-04 | Dental implants detail route | VERIFIED | Playwright route/title | Shared generic molar art | P2 |
| PUB-05 | Root canal detail route | VERIFIED | Playwright route/title | Shared generic molar art | P2 |
| PUB-06 | Teeth whitening detail route | VERIFIED | Playwright route/title | Shared generic molar art | P2 |
| PUB-07 | Braces and aligners detail route | VERIFIED | Playwright route/title | Shared generic molar art | P2 |
| PUB-08 | Smile makeover detail route | VERIFIED | Playwright route/title | Shared generic molar art | P2 |
| PUB-09 | Kids dentistry detail route | VERIFIED | Playwright route/title | Shared generic molar art | P2 |
| PUB-10 | Cosmetic dentistry detail route | VERIFIED | Playwright route/title | Shared generic molar art | P2 |
| PUB-11 | Tooth extraction detail route | VERIFIED | Playwright route/title | Shared generic molar art | P2 |
| PUB-12 | Doctor directory route | VERIFIED | Route loads; API filters unapproved profiles | Empty until approved clinician records exist | P2 |
| PUB-13 | Doctor detail route behavior | VERIFIED | Unapproved/nonexistent profile safely resolves | No approved profile data available to validate real profile | P2 |
| PUB-14 | Gallery route | VERIFIED | Playwright route/title | Approved gallery is empty/placeholder | P2 |
| PUB-15 | Appointment route | VERIFIED | Playwright route and completed booking | Five-step flow tested on local environment | P1 |
| PUB-16 | Contact route | VERIFIED | Playwright route and API integration | Public contact details remain withheld | P1 |
| PUB-17 | Privacy notice route | VERIFIED | Playwright route/title; consent link exists | Client/legal review still required | P1 |
| PUB-18 | Home introduction | PARTIAL | Home visual review | Extend approved hospital introduction | P2 |
| PUB-19 | Featured treatment content | PARTIAL | Home treatment section exists | Replace generic glyph cards with approved art | P2 |
| PUB-20 | Doctor introduction on home/about | BLOCKED | Directory is gated | Requires approved identities, qualifications and copy | P2 |
| PUB-21 | Facilities and technology content | PARTIAL | About route exists | Facility specifics need approved material | P2 |
| PUB-22 | Before/after gallery | NOT IMPLEMENTED | No comparison interaction found | Build only from approved and consented images | P2 |
| PUB-23 | Verified testimonials | BLOCKED | No approved testimonials | Client must provide verified content/permissions | P2 |
| PUB-24 | Opening hours and emergency contact | BLOCKED | Gated public settings return empty | Client approval required; no invented values | P1 |
| PUB-25 | Google Maps location | BLOCKED | No approved address/map | Requires approved location and map credentials | P2 |
| PUB-26 | Approved clinic contact display | BLOCKED | Settings endpoint returns empty until approval | Requires client approval | P1 |
| PUB-27 | Home booking preview | NOT IMPLEMENTED | CTA exists; no embedded slot preview | Add compact booking preview after core content approval | P3 |
| PUB-28 | Distinct visuals per treatment | VERIFIED | Playwright opened all eight public treatment details and loaded their mapped models: implant/denture, anatomy/laser, whitening/scaling, braces/aligner, bridge, filling, pediatric/chair, extraction/instruments; each route rendered R3F canvases without missing fallbacks | Educational illustrations need dental review before publication | P2 |

## Additional treatment services (1/1 verified)

| ID | Feature | Status | Testing / evidence | Issue / required improvement | Priority |
|---|---|---|---|---|---|
| TRT-01 | Additional advertised services without duplicates | VERIFIED | Five new slugs are seeded idempotently as inactive drafts; seed was run twice; integration finds exactly one of each and confirms none are public | Clinical copy and assets are intentionally empty; clinician/client review is required before activation | P1 |

## 3D, motion and interaction (5/12 verified)

| ID | Feature | Status | Testing / evidence | Issue / required improvement | Priority |
|---|---|---|---|---|---|
| 3D-01 | Three.js / React Three Fiber implementation | VERIFIED | R3F Canvas loaded hero, implant and anatomy GLBs in local production preview | Local parametric educational meshes need clinical model review | P1 |
| 3D-02 | Interactive implant scene and hotspot | VERIFIED | `/models/dental-implant.glb` returned 200; Playwright toggled exploded view, hotspot, zoom and reset | Models are illustrative and require clinical review before publication | P1 |
| 3D-03 | Reduced-motion/static fallback | VERIFIED | Reduced-motion browser emulation: no canvas, image fallback | Also verify no-WebGL and low-memory devices | P1 |
| 3D-04 | Homepage floating tooth | VERIFIED | Homepage loaded `/models/hero-tooth.glb` (200); R3F adds gentle float/rotation; mobile uses WebP fallback | Custom model is illustrative; clinical review remains necessary | P1 |
| 3D-05 | Anatomy model | PARTIAL | Root-canal page loaded `/models/tooth-anatomy.glb` (200); screenshot shows enamel, dentin and pulp cutaway | Parametric geometry needs dental review and further shape refinement | P1 |
| 3D-06 | Braces/aligner model | VERIFIED | Playwright loaded `dental-braces.glb` and `clear-aligner.glb`; both rendered canvases, loaded WebP fallbacks in reduced-motion mode, and the Brackets hotspot exposed its accessible description | Educational models need dental review; full drag/touch interaction coverage remains | P1 |
| 3D-07 | Rotate/pause/reset/zoom controls | PARTIAL | Playwright verified implant pause, explode, hotspot, zoom and reset controls | Drag/touch rotation, zoom limits and non-implant controls need further checks | P2 |
| 3D-08 | Dental material textures/contact shadows | PARTIAL | Blender GLBs include PBR porcelain, dentin, pulp, titanium and gingiva materials | Texture maps, contact shadows and reviewed surface detail remain absent | P1 |
| 3D-09 | Cinematic camera and scroll-driven motion | PARTIAL | Added restrained hero parallax and intersection-observer section reveals; no scroll-controlled camera sequence | Measure on real devices; add camera choreography only if performance allows | P2 |
| 3D-10 | 3D treatment cards | PARTIAL | Home cards use perspective tilt, hover lift and shadow; Playwright verified the hover transform | Verify off-center pointer tilt, touch equivalent and reduced-motion behavior | P3 |
| 3D-11 | Page transitions and depth gallery transitions | PARTIAL | Added pathname-triggered route entrance, gallery image hover transitions and lightbox entrance; reduced-motion CSS removes effects | Verify client navigation and gallery open/close with approved images | P3 |
| 3D-12 | Lazy scene loading/performance | PARTIAL | Fifteen GLBs and fifteen WebP fallbacks; all eight treatment routes loaded mapped GLBs in Playwright. GLBs total 3.16 MB (largest 570 KB); WebPs total 333 KB (largest 42 KB). Reduced-motion and 390/768/1440px checks passed | Measure real-device decode/frame costs; verify WebGL-loss fallback and production budgets | P1 |

## Appointment booking (9/11 verified)

| ID | Feature | Status | Testing / evidence | Issue / required improvement | Priority |
|---|---|---|---|---|---|
| BK-01 | Five-step public booking flow | VERIFIED | Playwright submitted a disposable end-to-end booking | Browser record deleted after verification | P1 |
| BK-02 | Patient/treatment/date/time validation | VERIFIED | Zod/API tests; invalid past date rejected | Add broader malformed field and browser error-state coverage | P1 |
| BK-03 | Slot availability | VERIFIED | Integration checks Sunday closure and available slots | Validate production clinic/doctor schedule | P1 |
| BK-04 | Asia/Kolkata date and slot handling | VERIFIED | API response and UI review show timezone | Validate daylight/time edge cases in staging | P1 |
| BK-05 | Concurrent slot conflict protection | VERIFIED | Two simultaneous same-slot requests: one accepted, one conflict | Run load test against target DB topology | P1 |
| BK-06 | Unique appointment reference | VERIFIED | Integration validates `SMX-YYYYMMDD-12HEX`; browser got reference | Add collision monitoring (very low probability) | P1 |
| BK-07 | MongoDB persistence and consent | VERIFIED | Integration asserts saved record/consent timestamp; disposable UI row removed | Production DB remains untested | P1 |
| BK-08 | Pending/confirmed/completed/cancelled lifecycle | VERIFIED | Integration exercises transitions and history | UI action coverage is incomplete | P1 |
| BK-09 | Privacy consent required and recorded | VERIFIED | Missing consent rejected; consent timestamp persisted | Client/legal wording approval remains | P1 |
| BK-10 | SMTP acknowledgement | PARTIAL | Optional implementation only | Configure provider and test delivery/failure/retry | P2 |
| BK-11 | Loading/success/error/duplicate submit states | PARTIAL | Success and loading UI present; success verified | Simulate backend failure and repeated click in browser | P1 |

## Admin, appointments and CMS (7/18 verified)

| ID | Feature | Status | Testing / evidence | Issue / required improvement | Priority |
|---|---|---|---|---|---|
| ADM-01 | Admin authentication and protected API | VERIFIED | Playwright disposable admin login returned 200 from `/api/auth/me`, dashboard and protected treatments/doctors/appointments endpoints; logout returned 200 and protected endpoints returned 401; account removed afterward | Verify token expiry and deployed-domain cookie behavior in staging | P1 |
| ADM-02 | Dashboard totals/trends | PARTIAL | Authenticated dashboard rendered six summary cards; dashboard API and UI are implemented | Trend chart values and empty/loading/error states need separate data-state checks | P2 |
| ADM-03 | Appointment search | VERIFIED | Authenticated browser search found a disposable appointment; API integration also searches by name/phone | Broader search edge cases and debounce behavior remain | P1 |
| ADM-04 | Status/treatment/doctor filters | VERIFIED | Authenticated status filter showed the matching disposable record; API integration tests status/treatment and doctor selection | Browser combinations for treatment/doctor filters remain | P1 |
| ADM-05 | Calendar data | VERIFIED | Authenticated calendar opened, rendered month days and navigated to another month; API integration returns test appointment | Verify selecting a day across month/year boundaries | P2 |
| ADM-06 | Appointment detail/history | VERIFIED | Authenticated disposable details dialog opened; focus entered, Shift+Tab stayed in dialog, Escape closed it and focus returned to opener; API returns history/consent | Add screen-reader announcement and real keyboard-device review | P1 |
| ADM-07 | Confirm/complete/cancel/reschedule | PARTIAL | Browser confirmed a request, cancelled a synthetic future appointment and rescheduled another with persisted history; integration verifies lifecycle and a reschedule conflict against an occupied active slot | Browser-complete past appointment and reschedule conflict case remain; future completion validation is covered | P1 |
| ADM-08 | Manual appointment | VERIFIED | Authenticated browser created a manual appointment; Mongo/API showed `confirmed` with consent false by default; fixture was removed | Repeat on staging with staff training/permissions review | P1 |
| ADM-09 | Server-side pagination | PARTIAL | API supports listing | Boundary/page-size behavior not load-tested | P2 |
| ADM-10 | Treatment management UI/API | PARTIAL | Authenticated Playwright created and removed an inactive internal test entry; API integration persisted an approved GLB reference, confirmed the public treatment response, rejected unapproved model references, and checked referenced-delete protection | Browser model assignment/replacement and approved-media replacement still need full workflow evidence | P2 |
| ADM-11 | Doctor management and approval | PARTIAL | Existing browser evidence created/edited an unpublished placeholder. Doctor delete now rejects records referenced by appointment history; public directory still filters approval and sample profiles | Approved clinician identity, qualifications, publish flow and browser schedule/edit/delete coverage require client review | P1 |
| ADM-12 | Doctor availability management | PARTIAL | Integration checks that an approved synthetic clinician gets slots on its configured weekday and none on a different weekday | Authenticated schedule editor and per-slot conflict behavior need browser coverage | P1 |
| ADM-13 | Gallery management | PARTIAL | Authenticated browser created, edited and confirmed deletion of an unapproved placeholder; API and public listing showed it absent afterward | Upload/storage and approved-media rights/publication review remain | P2 |
| ADM-14 | Testimonial management | PARTIAL | API integration created an unpublished disposable record, confirmed public hiding and exercised authenticated deletion; UI edit/remove controls are present | Consent/provenance and authenticated browser CRUD remain blocked on approved source material | P2 |
| ADM-15 | Contact enquiry inbox | VERIFIED | Disposable enquiry appeared in the authenticated inbox; integration verified unauthenticated delete returns 401, authenticated delete succeeds, repeated delete returns 404, and the enquiry is absent afterward | Verify retention policy and public contact form failure states | P1 |
| ADM-16 | Clinic settings/site settings | PARTIAL | Authenticated browser saved blank clinic settings with approval false and confirmed public response remained empty; empty optional strings/URLs now clear successfully | Test actual reviewed clinic schedule, field validation and publication only after client approval | P1 |
| ADM-17 | Homepage hero desktop/mobile and SEO settings | PARTIAL | Unapproved SEO drafts remained hidden; hero settings can reference approved media-library paths | Verify hero replacement and responsive preview through CMS; client approval remains required | P1; needs approved image assets |
| ADM-18 | Media upload, replacement, removal and library | PARTIAL | `scripts/media-provider-compat-check.mjs` passed against a disposable localhost Mongo database: local WebP/GLB records, authenticated preview, anonymous draft denial, provider metadata persistence, approval delivery, exact byte delivery with Cloudinary selected for new uploads, reference-protected deletion and cleanup. Isolated API startup replaced the planted legacy sparse index with the provider-ID partial unique index. Playwright loaded the fixture implant treatment: uploaded WebP rendered at 1200×1000; one R3F canvas rendered at 718×843 and fetched the approved GLB (139,148 bytes transferred). | Live Cloudinary uploads, authenticated provider preview, Cloudinary metadata, approved remote delivery, provider cleanup and remote orphan scan remain blocked: no credentials in API/process environment. Existing uploaded local records were 0 before this run; only bundled assets require no media-library migration. | P1; credentials required |

## Database, security and privacy (8/10 verified)

| ID | Feature | Status | Testing / evidence | Issue / required improvement | Priority |
|---|---|---|---|---|---|
| DB-01 | MongoDB development connectivity | VERIFIED | Integration script connected and completed CRUD | Production/staging connectivity not tested | P1 |
| DB-02 | Mongoose schemas, timestamps and relationships | VERIFIED | Source schema review and integration behavior | Full schema review still needed for every optional field | P2 |
| DB-03 | Unique active slot/index conflict protection | VERIFIED | Concurrent API integration test | Verify index state on production database | P1 |
| DB-04 | Separate environment/seed safety | VERIFIED | Development URI guard in integration; seed review | Provision and verify separate staging/prod DBs | P1 |
| DB-05 | Admin role authorization | VERIFIED | Unauthorized admin API 401; login-protected endpoints | Threat-model multi-admin/staff roles | P1 |
| DB-06 | Secure cookies and proxy trust configuration | VERIFIED | Code review; deploy settings documented | Production TLS and reverse proxy not tested | P1 |
| DB-07 | Public approval/privacy gates | VERIFIED | Tests assert public doctor/settings responses are empty preapproval | Add publication audit for every content type | P1 |
| DB-08 | Consent and private/no-store patient responses | VERIFIED | Consent integration and private cache headers checked | Review all error/log paths against patient data | P1 |
| DB-09 | Input sanitization, rate limits, CORS/CSRF | PARTIAL | Integration rejected missing and foreign Origin on cookie-auth mutations, rejected a NoSQL object in the treatment slug, and exercised invalid inputs; login, booking, contact and media-upload rate limits are configured; Express Helmet and Next security response headers were observed locally | Brute-force/rate-limit load, stored-XSS payloads, deployed cookie behavior and deeper abuse coverage remain | P1 |
| DB-10 | Secret, credential and repository-history scan | PARTIAL | Actual process and API `.env` had no Cloudinary variables; populated values were found in `.env.example` during inspection and immediately scrubbed; template fields now blank; full `npm audit` reports zero vulnerabilities | If removed template values were live, rotate them; no Git repository exists for history scanning, and production secret rotation/scanner remain | P1 |

## Performance, accessibility, responsive and release (3/13 verified)

| ID | Feature | Status | Testing / evidence | Issue / required improvement | Priority |
|---|---|---|---|---|---|
| OPS-01 | Local page/API timings and transfer size | VERIFIED | One cold home sample and one treatment API sample | Repeat, segment route/asset, measure real devices and staging | P2 |
| OPS-02 | Responsive overflow on representative routes | VERIFIED | 5 routes × 3 widths with no horizontal overflow | Seven widths on all routes remain required | P1 |
| OPS-03 | Full seven-width route matrix | PARTIAL | Home route checked at 320, 375, 390, 768, 1024, 1440 and 1920 CSS px in Playwright with no horizontal overflow; prior dashboard and route checks remain in prior report | Seven widths across every route, authenticated detail/CMS states and real-device behavior still need review | P1 |
| OPS-04 | Lighthouse/Web Vitals | BLOCKED | Lighthouse runner not installed/available | Run in staging CI and record scores | P2 |
| OPS-05 | Accessibility/keyboard/screen reader/contrast audit | PARTIAL | Authenticated browser verified appointment dialog focus entry/containment/Escape/return-focus, CMS tab ArrowLeft/ArrowRight/Home/End with labelled tabpanel, and keyboard-focusable 320px table scrolling with visible focus ring | Complete WCAG contrast, screen-reader and manual focus-order review | P1 |
| OPS-06 | Loading/empty/error states across pages | PARTIAL | Booking success and admin loading/empty states exist | Exercise offline/server errors and empty states throughout | P1 |
| OPS-07 | Production build/typecheck/tests | VERIFIED | 12 Dec regression: API/web typecheck passed; 4 unit tests passed; API/Mongo integration passed (booking race, persistence, auth, validation, CRUD/approval); Next/API production build generated 14 routes; full `npm audit` found 0 vulnerabilities | No lint command configured; Cloudinary provider integration remains untested without credentials | P1 |
| OPS-08 | Page transition and motion reduced-motion audit | PARTIAL | Reduced motion tested for 3D fallback | Motion effects are sparse; inspect all CSS animation | P2 |
| OPS-09 | Live SMTP | BLOCKED | SMTP credentials/provider absent | Client/provider configuration and test recipient required | P2 |
| OPS-10 | Production MongoDB, HTTPS, backup/restore | BLOCKED | Local environment only | Provision production and test restore/health check | P1 |
| OPS-11 | Approved clinic/doctor/medical content | BLOCKED | Public gates intentionally hide unapproved content | Client approval and clinical review | P1 |
| OPS-12 | Client-approved imagery and media rights | BLOCKED | Gallery remains pending approved assets | Supply assets and releases/permissions | P1 |
| OPS-13 | Public deployment/client approval | BLOCKED | Not deployed | Complete release gates and obtain explicit client approval | P1 |

