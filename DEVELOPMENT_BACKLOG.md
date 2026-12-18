# Development backlog

**Current scope: INR 0 internship demo, not paid staging.** FREE_DEPLOYMENT_GUIDE.md is authoritative: Netlify Free/conditional eligible Hobby, one Render Free API, Atlas Free, Cloudinary Free, no worker/SMTP/paid resource. Config/tests/builds and cold-response retry/gateway checks passed locally. Earlier production/paid readiness material below is historical/future acceptance, not a budget request or authorization; original counts unchanged.
Production audit 18 December: NOT READY. New local CSP/indexing, seed/data-isolation and minimal worker-configuration fixes passed; current dependencies have zero advisories. Actual topology/delivery/backup/native restore, distributed abuse limits, privacy/content/clinical/device/AT approvals, monitoring and versioned release remain. See PRODUCTION_LAUNCH_CHECKLIST.md and OPERATIONS_RUNBOOK.md. Master totals unchanged 69/13/11/0.

Local demonstration preparation completed: isolated retained seed, guarded sample-clinician preview, no outbound mail, image-only 13-service catalogue and browser/DB verification. See LOCAL_DEMO.md and latest TESTING_REPORT.md. This does not resolve client/clinical/provider/staging/manual-review gates or change the 69/13/11 totals.
Readiness continuation, 17 December 2026: **69 VERIFIED / 13 PARTIAL / 11 BLOCKED = 93**. No promotions. Applicable asset/browser/live Cloudinary evidence reused; no unchanged visual suites repeated.

Latest local closures: persistent independent mail worker with safe bounded retries, lease fencing and explicit ambiguous-outcome handling; protected queue metrics; bounded login/contact/booking rate caps; two treatment text escaping surfaces. Local results passed; actual hosting/provider/security/manual approval criteria remain open.

## All 24 incomplete requirements

See [REMAINING_ACCEPTANCE_MATRIX.md](REMAINING_ACCEPTANCE_MATRIX.md) for every existing ID, missing acceptance criterion, work possible/completed now, required client/owner input and exact evidence needed. The same data is in artifacts/remaining-requirements.json. Original superseded 3D IDs remain counted until an explicit baseline decision; image-only cards/details stay intact.

## Work completed this pass

- Persisted nonblocking booking acknowledgement with safe Kolkata/pending text, TLS/timeouts and privacy-safe logs; local delayed/rejected mail retains the appointment and reference. Bounded retries now run in an independent durable worker; ambiguous sends are not automatically replayed and delivery is not claimed.
- Strict production origins/database/TLS/proxy/media/environment checks, cookie logout consistency, no public secret names and source/build canary evidence. Two-service template prepared; no deployment.
- Disposable logical backup/restore with types, relationships, consent, publication and unique-slot verification; native tools/Atlas restore remain unverified.
- Manual AT/device/client/clinical checklists, secure submission handoff/demo outline, deployment/SMTP/recovery runbooks and updated setup instructions.

Live SMTP is BLOCKED by missing SMTP_HOST/SMTP_FROM/SMTP_USER/SMTP_PASSWORD/SMTP_TEST_RECIPIENT. Production, manual and clinical acceptance remains open, independent of successful local code tests.

## Retained development work IDs

| ID | Work | Current evidence / remaining acceptance |
|---|---|---|
| BL-01 | Obtain and approve clinic identity/content | Approved address, phone, email, hours, emergency instructions, clinician identities/qualifications, and clinical review; public APIs publish only approved records. |
| BL-02 | Provision staging and production infrastructure | Render API blueprint and deployment instructions are prepared. Added a confirmation-gated one-time admin bootstrap and verified it against an isolated local Mongo DB (first admin succeeds, password is hashed, repeat is refused). Strict production API/web guards and local logical restore now pass; still provision staging/production DBs, HTTPS/secrets and actual Atlas backup policy/restore. No hosted environment accessed. |
| BL-03 | Security release review | Exact-Origin enforcement, Helmet API headers and Next security headers are implemented and observed locally; malformed NoSQL query input is rejected and full npm audit now has zero findings. A values-redacted scan found populated Cloudinary API key/secret and MongoDB URI settings in local commit `8da4a7c`; no values were emitted and a remote is configured; visibility and pushed revision are unverified. Treat credentials as exposed: owner must revoke/rotate them and arrange history purge before sharing/pushing. `.git` is read-only here. Also verify deployed cookie/CORS/CSRF layout, test brute-force limits, stored XSS and patient-data log paths. |
| BL-04 | Complete authenticated admin browser E2E | Local session expiry, pagination boundaries, past completion, lifecycle/conflict and protected-route evidence now passes. New malformed-response and calendar recovery regressions pass. Remaining deployed cookie/session topology, production-volume and staff/AT review. |
| BL-05 | Verify all CMS workflows | CMS lifecycles, dated private testimonial consent/provenance/withdrawal, enquiry management and settings publication/schedule preservation passed. ADM-14 and ADM-18 VERIFIED. Real content approvals remain; no Cloudinary connectivity blocker. |
| BL-06 | Complete full responsive matrix | Prior seven-width public/admin baseline retained. Latest 75 layout checks cover 15 views at five widths plus detail-dialog widths. Complete seven-width editor permutations and physical devices (OPS-03). |
| BL-07 | Accessibility and failure states | 35 axe audits have zero violations after semantic/contrast/focus fixes. Public/admin HTTP failures, public connection-refused and form/mutation recovery passed. Manual screen-reader, native zoom, incomplete contrast/captions and nested state review remain (OPS-05/06). |
| BL-08 | Clinical 3D asset review and quality | Fifteen GLBs/WebP assets retained; cards/details are image-only, hero unchanged. Clinical shape/material review and hardware measurements remain. Do not restore retired viewers. |
| BL-09 | Performance release measurements | Lighthouse desktop/mobile and Web Vitals on staging; measure model first-visible/decode, API latency distributions and image transfer; establish budgets and optimize. |
| BL-10 | Legal/privacy and patient operations | Approve consent wording, retention/deletion rules, privacy notice and acknowledgement templates; verify access/audit history. |
| BL-22 | Durable media storage and replacements | Functional provider verification COMPLETE: isolated live Cloudinary image/raw uploads, private gates, optimized delivery, replacement, protected deletion, reconciliation dry run and cleanup passed. Local compatibility passed; ADM-18 VERIFIED. Staging operations, owner credential rotation and media rights remain separate gates. |
| BL-11 | Add approved clinic photography and gallery | Synthetic educational before/after shade comparison is implemented and keyboard/touch tested. Still obtain approved facility imagery and only real patient comparisons with documented rights/consent and clinical review; keep gallery publication approval in place. |
| BL-12 | Improve treatment-specific pages | Eight image-only treatment details, CMS overrides, distinct content structure and treatment-preselected booking links have passing evidence. Real medical wording and illustrations need clinical/client approval. |
| BL-13 | Complete home/about content | Homepage availability preview with loading/empty/error/retry and booking handoff is implemented. Remaining content includes approved introduction, facilities/technology, clinician preview, verified testimonials, hours/emergency contact/map and approved photography. |
| BL-14 | Complete 3D interaction verification | Original detail-viewer evidence is historical; user explicitly removed those viewers. Remaining homepage/shared WebGL/hardware review and baseline scope reconciliation. |
| BL-15 | Appointment SMTP integration | Durable independent worker, bounded retry/lease fencing/restart/concurrency and local delay/rejection/duplicate-safety tests pass. Supply full SMTP settings and explicit test recipient; verify live acceptance and independent delivery without duplicate rebooking. |
| BL-16 | Admin details and management ergonomics | Search/pagination/status/reschedule/session expiry and five-width details have passing evidence. Latest malformed-response and focus-return fixes passed. Production-scale and manual staff/AT review remain. |
| BL-18 | Seed and data lifecycle review | Idempotent disposable seed, no patient-like production data; verify retention/archive and audit log policy. |
| BL-19 | Motion design system | Normal/reduced browser motion evidence retained. Latest reduced-motion hero uses a decoded static image and no canvas. Physical-device frame times remain unmeasured. |
| BL-20 | Interactive 3D cards/gallery depth | Original 3D cards superseded by image-only direction. Retain 3D-10 PARTIAL pending baseline scope decision. Do not add removed controls. |
| BL-21 | Design tool reconciliation | Restore Figma access and confirm editable system/screens; create Stitch screens once authenticated project is available. |


## Next owner/client actions

Use OWNER_ACTION_CHECKLIST.md as the single canonical list of inputs, configuration locations, verification and existing IDs. Execute STAGING_SMOKE_TEST.md only after separate staging authorization. The remaining acceptance matrix remains authoritative for all 24 incomplete IDs; counts remain 69/13/11.

HTTPS staging configuration is prepared for Vercel + two Render services; first-start empty-DB index inspection is fixed and tested. Next work requires owner account/project access, approved origins/cookie domain strategy, plans/regions/budget, rotated Atlas/Cloudinary credentials and designated SMTP inbox. Follow DEPLOYMENT_CONFIGURATION.md and STAGING_SMOKE_TEST.md only after authorization; no public staging seed/demo import. Counts unchanged.
