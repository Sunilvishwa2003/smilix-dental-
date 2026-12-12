# Testing report

**Checked:** 11 December 2026 against local app and development database. All automated records used disposable values; the Playwright UI booking record/audit log were deleted, and the snapshot containing its fake values was removed.

| Check | Result |
|---|---|
| API and web typechecks | Passed when run sequentially after build. One concurrent run raced Next.js `.next/types` regeneration and failed; rerun sequentially passed. |
| Production API/web build | Passed; 14 Next.js routes generated/listed. |
| Unit test | Passed: one Zod validation test. |
| Development seed | Passed twice against local development DB; five extra service slugs remained unique. |
| API integration | Passed after final code fixes: consent enforcement/storage, concurrent booking and reschedule slot conflicts, persistence, timezone/closed day and clinician weekday availability, authorization, search/filter/calendar/details, lifecycle, manual booking defaults, approval gates, site-settings draft/publish and local-path validation, treatment-draft visibility, gallery delete authorization/success/repeat-404, contact and cleanup. |
| Public route loading | Playwright opened home, about, treatment listing, all eight detail URLs, doctor list, one profile path, gallery, appointment, contact and privacy. No route-level failure observed. |
| Booking browser flow | Completed 5 steps to pending success/reference; development record and associated audit log were deleted. |
| Admin browser | Earlier authenticated dashboard/CMS/appointment checks remain recorded above. This continuation created a disposable admin in the guarded development database, logged in through Playwright, and received HTTP 200 from `/api/auth/me`, dashboard, treatment, doctor and appointment endpoints. Logout returned 200; after deleting the test admin, identity and dashboard returned 401. No patient records were read; the disposable account was removed. Upload/storage and other CMS flows remain unverified. |
| Responsive overflow | 17 public routes plus unauthenticated login checked at 320/375/390/768/1024/1440/1920px (126 checks), plus authenticated dashboard at the same seven widths: zero document overflow after fixing mobile admin header/calendar wrapping. Calendar-open and CMS tabs checked at 320px. Remaining dialog/CMS all-width layouts and real devices are unverified. |
| Hero banner CMS | Asset WebP served HTTP 200 at 77,238 bytes; homepage uses CSS variable fallback for desktop/mobile; API prevents public display until approved. Authenticated UI saved an unapproved SEO draft, confirmed public settings hidden, then restored/published the original approved settings. |
| Treatment image management | Integration created a disposable active treatment with a local image path and verified public API exposure; an external image URL was rejected; record was deactivated and removed. Production build passed after adding optional images to public cards and detail pages. |
| Reduced motion and WebGL | Implant, root-canal anatomy and braces scenes each rendered a canvas on scroll with three labelled hotspots and four controls; hotspot selection updated state and Pause toggled to Play. Reduced motion showed the static fallback with zero canvas. Forced WebGL failure, reset/zoom bounds, drag/touch and real-device behavior remain untested. Models are primitive educational illustrations, not clinically reviewed assets. |
| Local performance | Single cold home sample: TTFB 90 ms, DOM ready 816 ms, FCP 840 ms, load 1030 ms, 31 resources, ~518.8 KB transfer; one treatments API request 9 ms. No production or distribution data. |
| Lighthouse | Not run: CLI/runner unavailable. No score claimed. |
| Console | Fresh production-preview page loads were clean. Authenticated admin actions showed no JavaScript failure affecting the tested flows; the unauthenticated admin `/api/auth/me` 401 is expected access control. Stale CSS requests observed in an earlier context disappeared after it was closed. |
| Lint | No lint script configured. |

## Local Blender GLB batch

`scripts/build_dental_assets.py` ran with Blender 5.0.1 and saved an editable scene at `apps/web/public/models/smilix-dental-models.blend`, fifteen GLBs and fifteen WebP fallbacks. Final asset sizes are recorded in the continuation pass below.

Playwright on the fresh production preview returned HTTP 200 while loading mapped GLBs on all eight treatment pages; all fifteen mapped asset URLs loaded in canvases. Homepage hero uses the GLB at desktop; reduced motion served WebP without canvas. The earlier implant/existing anatomy control screenshots remain evidence for those models.

After the final code changes, `npm.cmd run typecheck`, `npm.cmd run build`, `npm.cmd test` and `node scripts/integration.mjs` all passed. The production build generated 14 Next.js routes.

The second Blender batch was verified in the production preview: smile-makeover, cosmetic-dentistry and tooth-extraction each rendered an R3F canvas for its mapped GLB, and each GLB/WebP returned HTTP 200. The Pontic and Forceps hotspot buttons updated their pressed state and accessible descriptions. The extraction page had no horizontal overflow at 390, 768 or 1440 px; reduced-motion on the filling page displayed its WebP fallback and no canvas. Those pages reported zero console errors. The API integration test, one unit test, typecheck and production build passed after these changes.

## Final re-run in this continuation

- `node scripts/integration.mjs` — passed against the development database.
- `npm.cmd run typecheck` — API and web passed.
- `npm.cmd test` — passed (one validation test).
- `npm.cmd run build` — API build passed and Next.js production build generated all 14 routes.
- Post-run database count query found zero synthetic appointment, contact, gallery, testimonial, doctor or treatment records. Clinic settings remain unpublished (`approved:false`).

Screenshots in `screenshots/` include [hero banner desktop](screenshots/hero-banner-desktop-preview.png), [hero banner mobile](screenshots/hero-banner-mobile-preview.png), home, mobile, implant and empty admin captures. Do not treat screenshots as patient records or as proof of complete route/accessibility coverage. Full feature evidence and outstanding tests are documented in `COMPLETE_PROJECT_AUDIT.md` and `MASTER_FEATURE_CHECKLIST.md`.

## Production readiness regression — 12 December 2026

- `npm.cmd run typecheck` — API and web passed.
- `npm.cmd test` — 4/4 unit tests passed: malformed/past slot, consent/contact validation, optional doctor/message validation, and admin appointment field/slot checks.
- `node scripts/integration.mjs` — passed against the guarded development MongoDB database, including concurrent duplicate booking (one 201 and one 409), persistence/consent, auth, wrong/missing Origin rejection, NoSQL-shaped input rejection, appointment lifecycle, settings/content approval, media preview/public gate/reference protection, treatment deletion, doctor-history deletion protection, testimonial deletion and contact cleanup.
- `npm.cmd run build` — API compile and Next.js production build passed; 14 routes generated.
- `npm.cmd audit` — 0 vulnerabilities after upgrading Mongoose/MongoDB driver and Nodemailer; external advisory registry queried successfully.
- Mongoose 9 update queries now use `returnDocument: 'after'`; the final API integration run emitted no Mongoose `new: true` deprecation warnings.
- Authenticated Playwright — local admin sign-in; media tab upload of a disposable existing WebP fallback produced a private draft; the draft was removed; a nonmedical inactive QA treatment was created and deleted through the CMS; logout cleared the cookie and the protected API returned 401. No patient data was used.
- Responsive simulation — homepage had no horizontal overflow at 320, 375, 390, 768, 1024, 1440 or 1920 CSS px. These are browser viewport simulations, not device tests, and do not establish full-route responsive coverage.
- Headers — local API health returned 200 with Helmet CSP and `nosniff`; local Next response returned 200 with `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and HSTS. API HSTS is intentionally absent in development; production uses Helmet HSTS.
- One warm local development browser sample after navigation: load event 709 ms, DOMContentLoaded 407 ms, health endpoint round trip 42 ms. Five `.glb`/`.webp` resource entries totalled 1,500 bytes transfer (mostly cached). This sample is not a cold start, Lighthouse result, production benchmark or real-device measurement.
- Cloudinary live uploads, private previews, deletes and orphan reconciliation were not executed because credentials are absent. The configured provider is code-reviewed/typechecked/built only. Lighthouse remains unavailable. The local files remain unchanged after the test; no public deployment occurred.

## Cloudinary credential and local compatibility check — 12 December 2026

- Credential presence check read process variables and actual `apps/api/.env` without printing values: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` and `CLOUDINARY_URL` were absent. The required `.env.example` names for live setup are `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` (optional folder override: `CLOUDINARY_FOLDER`).
- `.env.example` unexpectedly contained populated Cloudinary fields during inspection. Those values were replaced with blanks immediately and were not copied elsewhere. Rotate them if they are genuine credentials; Git history is unavailable here, so prior exposure cannot be checked.
- Local compatibility passed: `npm.cmd run typecheck`, `npm.cmd test` (4/4), and `node scripts/integration.mjs` passed using the local provider. Playwright opened the implant treatment, observed one R3F canvas, confirmed `/models/dental-implant.glb` HTTP 200, and confirmed the local WebP fallback loaded. No Cloudinary-enabled mixed-provider run was possible.
- Read-only Mongo inspection found 0 local-provider media-library records (0 local files, 0 missing, 0 bytes), so no uploaded local media records are queued for migration. The fifteen GLBs and fifteen WebP fallbacks are frontend-bundled public assets and remain with the web deployment.
- `npm run media:reconcile -w apps/api -- --dry-run` was attempted and stopped at the credential guard before database or Cloudinary access. Remote orphan count is unknown; the live dry run remains blocked.

## Isolated media-provider compatibility check — 12 December 2026

- `node scripts/media-provider-compat-check.mjs` passed against a unique localhost Mongo database. It seeded two local-provider uploads from existing site WebP/GLB assets, verified admin login/preview, anonymous draft denial, Mongo metadata, approval-gated HTTP delivery, and byte-for-byte response integrity.
- With Cloudinary selected for new uploads and nonfunctional placeholder configuration, the same local WebP and GLB records remained served through their API URLs. Playwright opened the isolated implant treatment page through a separate Next test build: the uploaded WebP rendered at 1200×1000, one R3F canvas rendered at 718×843, and the uploaded GLB request completed with 139,148 bytes transferred (~51 ms). A treatment referencing both blocked deletion with HTTP 409; after unlinking, both records were deleted and public access returned 404.
- The test planted the legacy sparse compound provider index in its isolated DB. API startup replaced it with the provider-ID partial unique index, after which two local records uploaded successfully. The fixture database and media directory were removed by the test cleanup.
- No Cloudinary API calls were made. The live-provider acceptance items and remote orphan scan remain blocked by missing Cloudinary credentials. The current development DB still has its legacy index until the API is restarted with the updated startup migration; no development or production media data was migrated or removed.
- After adding the folder override, `npm.cmd run build` passed and generated all 14 Next.js routes. No Cloudinary folder was used because credentials were absent.

## Implementation sprint regression pass � 11 December 2026

- Sequential checks passed: `npm.cmd run typecheck`, `npm.cmd test` (1 pass), `node scripts/integration.mjs`, and `npm.cmd run build`; the production build generated 14 routes. The final desktop-only CSS crop change was followed by a successful production rebuild.
- Blender 5.0.1 created fifteen GLBs and fifteen WebP fallbacks from `scripts/build_dental_assets.py`. GLBs are 3,157,132 bytes total (largest 570,440 bytes); WebPs are 333,394 bytes total (largest 41,900 bytes).
- Playwright loaded all mapped assets on all eight treatment pages. Braces/aligner each rendered a canvas; the Brackets hotspot showed its accessible text. Reduced-motion emulation rendered both static WebPs without a canvas. Widths 390, 768 and 1440 had no horizontal overflow.
- Authenticated admin browser test uploaded a WebP, saw it as a private draft, approved and served it publicly (HTTP 200), then removed it. API integration rejected invalid GLB bytes and unauthenticated private previews, verified unpublished public denial and approved GLB response, assigned a model to a disposable treatment, rejected the unapproved reference, and prevented deleting a referenced asset. Temporary admin, media, treatment, and interrupted booking fixtures were removed.
- A Playwright screenshot of the hero is saved as `artifacts/smilix-home-hero-crop.png`. A warm local sample read TTFB 18 ms, DOM content loaded 59 ms, load 82 ms and 32 KB transfer; the hero GLB was cached. It is not a cold or production benchmark. Lighthouse remains unavailable.
- No patient data was used in new fixtures. The only active persisted content still requiring attention is the previously existing clinic settings record with `approved:false`.
