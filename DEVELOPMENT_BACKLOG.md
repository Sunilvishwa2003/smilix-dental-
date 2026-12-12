# Development backlog

Priorities follow release risk and dependencies. P1 items block release; P2 materially improve the requested product; P3 polish.

## P1 — release critical

| ID | Work | Evidence / acceptance criteria |
|---|---|---|
| BL-01 | Obtain and approve clinic identity/content | Approved address, phone, email, hours, emergency instructions, clinician identities/qualifications, and clinical review; public APIs publish only approved records. |
| BL-02 | Provision staging and production infrastructure | Separate databases and credentials; HTTPS, health checks, bounded proxy config, backups enabled and restore drill recorded. |
| BL-03 | Security release review | Exact-Origin enforcement, Helmet API headers and Next security headers are implemented and observed locally; malformed NoSQL query input is rejected and full npm audit now has zero findings. Still verify deployed cookie/CORS/CSRF layout, rotate secrets, scan the real Git history, test brute-force limits, stored XSS and patient-data log paths. |
| BL-04 | Complete authenticated admin browser E2E | Browser now verified sign-in/sign-out, protected identity denial after sign-out, search/status filter, calendar, detail keyboard behavior, status updates/cancel, manual booking defaults, reschedule and history. Still test token expiry, past-completion UI, occupied-slot conflict in browser, pagination boundaries and failure cases; keep fixtures disposable and clean them. |
| BL-05 | Verify all CMS workflows | Authenticated browser verified media upload as private draft, removal, and inactive treatment create/remove. API integration verified signature rejection, preview auth, approval gating, GLB assignment, treatment reference protection, doctor-history delete protection and testimonial deletion. Still test doctor availability editor, full banner/image replacement and contact deletion in browser; Cloudinary is configured in code but no account credentials are available for provider CRUD tests. |
| BL-06 | Complete full responsive matrix | Home page checked at all seven requested CSS widths in Playwright. Complete the same matrix for public routes and authenticated forms, dialogs, calendar, media previews and tables; include real-device checks. |
| BL-07 | Accessibility and failure states | Keyboard-only and screen-reader review, contrast/focus/errors; simulate API timeout/500/offline and duplicate submission; correct announcements and recovery. |
| BL-08 | Clinical 3D asset review and quality | Local Blender scene now contains fifteen editable asset sets with fifteen GLBs and WebP fallbacks; every mapped treatment route loads in Playwright. GLBs total 3.16 MB (largest 570 KB). Get dental review, refine approved models/material maps, validate no-WebGL fallback and measure hardware performance. Blender MCP remained disconnected; Meshy was not used due license ambiguity. |
| BL-09 | Performance release measurements | Lighthouse desktop/mobile and Web Vitals on staging; measure model first-visible/decode, API latency distributions and image transfer; establish budgets and optimize. |
| BL-10 | Legal/privacy and patient operations | Approve consent wording, retention/deletion rules, privacy notice and acknowledgement templates; verify access/audit history. |
| BL-22 | Durable media storage and replacements | Local disk remains supported for development and existing records retain provider metadata. Production defaults to Cloudinary; authenticated image/raw uploads, optimized delivery through no-store approval-gated API proxy, upload progress, metadata, failed-write cleanup, reference protection and exact-ID orphan reconciliation are implemented. Live upload and migration require Cloudinary credentials; test full hero/treatment replacement in staging. See `MEDIA_STORAGE_CONFIGURATION.md`. |

## 12 December 2026 implementation progress

- Added Cloudinary provider selection and MongoDB media provider fields while retaining local-disk records. Added strict production configuration, private previews, public approval checks, server-side image transformations, byte proxying, upload progress, replacement/removal guards, orphan reconciliation, deployment templates and setup docs.
- Added treatment, doctor and testimonial deletion operations with protections for treatment/doctor appointment references; added CMS remove controls. Mongoose 9 return queries use `returnDocument: 'after'` to avoid runtime deprecation warnings.
- Enforced exact Origin on state-changing routes, added Helmet API headers and Next response security headers, and upgraded Mongoose/MongoDB driver and Nodemailer dependencies after a critical/high audit finding. Full dependency audit now reports zero vulnerabilities.
- Local checks: typecheck, 4 unit tests, MongoDB API integration and Next/API production build passed. Authenticated Playwright exercised private-draft media upload/removal and inactive treatment create/delete. Home had no horizontal overflow at all seven target CSS widths.
- Cloudinary verification pass (12 December 2026): no credentials were present in process variables or `apps/api/.env`; nonempty `.env.example` values were scrubbed and not used. `scripts/media-provider-compat-check.mjs` passed in an isolated localhost database for local WebP/GLB draft privacy, preview, Mongo metadata, approved delivery, mixed-provider retrieval, reference-protected deletion and cleanup. It found and reproduced a sparse compound index defect; schema and API startup now migrate the exact legacy index to a provider-ID partial unique index. The isolated database used `CLOUDINARY_FOLDER=smilix-media-test`, but live uploads and dry-run remote listing remain blocked because credentials are absent. No migration was run on development or production media; see `MEDIA_STORAGE_CONFIGURATION.md` and `TESTING_REPORT.md`.
- Remaining external work: configure Cloudinary and test live provider flows; complete full CMS/browser/responsive/accessibility/error coverage; provision staging/prod Atlas/SMTP; obtain content and clinical approvals; run Lighthouse and backup restore checks. No deployment performed.

## P2 — product completeness

| ID | Work | Evidence / acceptance criteria |
|---|---|---|
| BL-11 | Add approved clinic photography and gallery | Facilities and clinic images with usage rights, categories, filters and accessible lightbox. |
| BL-12 | Improve treatment-specific pages | Distinct approved art per treatment, related guides, medically reviewed benefits/process/FAQs and dynamic metadata. |
| BL-13 | Complete home/about content | Approved introduction, facilities/technology, doctor preview, verified testimonials, hours/emergency contact/map and approved before/after content. |
| BL-14 | Complete 3D interaction verification | All eight treatment pages and fifteen mapped GLBs render. Implant controls and a braces hotspot have evidence; reduced-motion fallback passed. Still test drag/touch, each model hotspot, zoom limits, WebGL loss and low-memory hardware. |
| BL-15 | Appointment SMTP integration | Configure provider and test success, provider outage, retry/idempotency and privacy-safe content with test inbox. |
| BL-16 | Admin details and management ergonomics | Test modal focus/keyboard, pagination boundaries, filter combinations, status history, empty/loading/error state. |
| BL-18 | Seed and data lifecycle review | Idempotent disposable seed, no patient-like production data; verify retention/archive and audit log policy. |

## P3 — premium interaction polish

| ID | Work | Evidence / acceptance criteria |
|---|---|---|
| BL-19 | Motion design system | Implemented hero parallax, section reveals, route entrance, treatment card tilt and gallery/lightbox transitions with reduced-motion overrides. Verify touch equivalents, interruption behavior, scroll timing and mobile frame time before expanding choreography. |
| BL-20 | Interactive 3D cards/gallery depth | Treatment cards have perspective hover/tilt; gallery has image and lightbox transitions. Verify off-center tilt and touch/keyboard equivalents; add deeper 3D only if design and performance review support it. |
| BL-21 | Design tool reconciliation | Restore Figma access and confirm editable system/screens; create Stitch screens once authenticated project is available. |

