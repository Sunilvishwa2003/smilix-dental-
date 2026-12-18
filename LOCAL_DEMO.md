# Local demonstration

Open **http://localhost:3010**; dashboard **http://localhost:3010/admin**. API: **http://localhost:4010**. The isolated MongoDB database is **smilix_demo_local**, always at `127.0.0.1:27017`. The normal development database and preview on 3000/4000 are separate.

## Commands (repository root)

```powershell
npm ci
npm run build -w apps/api
npm run demo:seed -- --database=smilix_demo_local --dry-run
npm run demo:seed -- --database=smilix_demo_local --apply
npm run demo:start -- --database=smilix_demo_local
```

MongoDB must already be running locally. The demo launcher ignores hosted database/SMTP settings and does not edit `.env`. It reserves loopback ports 3010, 4010 and 4012, fails if occupied, verifies API health, and starts an isolated `.next-demo` frontend. A prominent banner identifies every page as a local demonstration. The local-only Next wrapper keeps the listener in an owned process so shutdown works without Windows process-tree permissions. It is not production deployment configuration.

Read **apps/api/data/demo/access.json** locally for the generated demo admin email/password. This file is ignored by Git; do not copy it into documentation or share it in screenshots. The seed never resets an existing admin password. Existing admin login and protected-route checks remain in use.

Stop without deleting any seeded content:

```powershell
npm run demo:stop
```

The stop command uses a private one-time runner token, verifies the three demo ports close, restores generated frontend type/config files, and leaves the normal preview running. Start again with the same command; no reseed is needed. For local edit/review, use the normal CMS while signed into port 3010.

## Retained data

| Section | Records / state |
|---|---|
| Treatments | 13 active local demonstration guides: original eight slugs plus crowns-bridges, tooth-fillings, dentures, laser-dentistry, teeth-cleaning. Treatment-specific descriptions, benefits, process, suitability, limitations, alternatives and FAQs; each explicitly awaiting clinical review. Image-only cards/details, including the two braces/aligner images. |
| Clinicians | Seven genuine reference profiles copied without duplicates, source fields or publication flags being upgraded. Three separately labelled fictional demo clinicians with neutral avatars and weekday availability inside configured clinic slots. No invented real qualifications, experience, photographs or schedules. |
| Appointments | 50 synthetic bookings on seven past/upcoming dates: 12 pending, 12 confirmed, 15 completed, 11 cancelled. Plausible names carry `(Demo)`; phones begin with zeros and are deliberately non-dialable; addresses use example.com. References follow the application's SMX/date/12-hex format with deterministic seed suffixes, rather than sending historic records through the future-only booking API. Histories follow pending → confirmed → completed or pending → cancelled. |
| Enquiries | 20 varied, non-sensitive synthetic requests, explicitly marked do-not-contact; admin inbox has two pages. |
| Testimonials | 10 labelled fictional drafts; inactive, unverified, permission=false, no consent date. No fabricated consent or editorial approval. Never public. |
| Gallery | 15 educational illustrations using all existing manifest WebP fallbacks; titles identify models/instruments as illustrations, not clinic or patient photographs. Local demo gallery publication is not clinical approval. No fabricated before/after outcomes. |
| Journey | Five meaningful reference steps retained in order, not padded. Existing approval flags stay unchanged; only this guarded demo environment previews its seeded journey drafts. |
| Videos | 10 topic drafts; four supplied reference titles plus six educational topics. All source URLs blank, thumbnail approval false and unpublished; no play controls. |
| Leadership/settings | One Founder/Managing Director leadership record, one coherent clinic settings record and existing site settings copied with provenance and flags intact. Founder is not a bookable clinician. Clinic/founder are currently unapproved and remain hidden publicly. |

The seven source clinicians currently have `approved:true`, `active:true`, **sample:true**. These source flags are preserved exactly; they remain excluded from public clinical/booking results. Only three seed-owned fictional profiles opt into guarded demo selection. Do not interpret the inherited flags as a new client sign-off. All seven reference portraits are missing. Neutral avatars are used; no photographs or qualifications were fabricated.

No mapped WebP is missing. Real clinic photographs, reference portraits, source videos and human content/clinical approval remain outstanding; the demonstration does not invent them. Opening hours and individual doctor availability remain separate; the seed does not change the development clinic's Sunday policy.

## Isolation, reruns and cleanup

Stable `seedBatch=smilix-local-demo-v1`, `seedKey` and deterministic IDs identify owned documents. Inserts use `$setOnInsert`, with timestamps disabled on updates; rerunning preserves IDs, contents, passwords, dates and manual edits. The first run's Kolkata anchor is stored privately, so dates do not shift on each rerun. Use deliberate cleanup/reseed if a later demonstration needs fresh upcoming dates. Existing unrelated content in the target causes a refusal rather than adoption or replacement.

Only the named loopback database is accepted; production mode, a development target or URI override is rejected. The seed reads only reference roster, clinic, site and journey/leadership/video content from smilix_development, never patient records, enquiries or admin credentials. Dry-run does not insert documents or create indexes. Reference-source snapshots matched before/after import.

`BOOKING_EMAIL_ENABLED=false` and SMTP fields are cleared by the launcher; every seeded acknowledgement is `not-configured`. Notification workers explicitly reject this demo database, even if started independently. Do not enable outbound mail or call/message demonstration contacts. Actual booking tests used the normal UI/API and a temporary record, then removed that verification record and its audit entries; the requested 50 records remain.

To remove **only seed-owned records**, first stop the demo, then:

```powershell
npm run demo:cleanup -- --database=smilix_demo_local
```

This explicit command deletes documents carrying this batch marker and its anchor state, never drops the database or deletes shared image files. It refuses before deletion if an unowned/manual appointment references seeded clinicians/treatments. Resolve such demo-only records in the UI first. Seeded records with manual edits are still seed-owned and are removed by explicit cleanup. Non-seed records are retained. Ignored credentials are retained for reseeding; remove the local access file separately only if you intend to generate a different demo admin password. **Cleanup was not executed against the retained seed.** Its refusal guard was tested using a temporary unowned reference, then that fixture was removed.

## Reproducible verification

```powershell
node scripts/verify-demo.mjs
npm run typecheck
npm test
```

The verifier checks repeat byte stability, dry-run, manual-edit preservation, unsafe target rejection, protected cleanup and private testimonial/video/outbound invariants; temporary verification edits are restored. Browser batches: scripts/browser-demo-public.mjs, browser-demo-admin.mjs and browser-demo-booking.mjs, using the existing Playwright tool. Admin/booking batches require an authenticated demo session; never embed credentials in scripts. The optional one-use loopback scripts/demo-browser-access.mjs bridge is for isolated local test automation only and exits after issuing the demo session; it does not change application authentication.

Browser evidence covers 13 detail routes, images, five treatment/admin widths, gallery/journey, public draft hiding, dashboard totals, appointment pagination/search/filter reset, enquiry inbox/search/details, CMS section counts and a real UI booking→matching DB record→confirmation refresh→cancellation/slot release. The temporary booking and audit records were removed. Screenshots: artifacts/demo-treatments-desktop.png, demo-treatments-mobile.png, demo-admin-desktop.png, demo-admin-mobile.png; all contain only illustrative/synthetic data.

Tests/build evidence and remaining approvals are recorded in TESTING_REPORT.md. Demo fixtures do not increase the 69/93 verified requirement count or establish production readiness. No deployment or external notifications were performed.
