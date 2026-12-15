# UI, UX and 3D audit

**Audit date:** 11 December 2026. Pages were opened in local Playwright; the homepage was also visually reviewed from desktop and mobile captures. The full public-route responsive pass is recorded below.

## Visual review

The site has a coherent restrained teal/white visual language and an editorial hero that reads more premium than a default hospital template. Type hierarchy and whitespace are consistent. The overall composition is long and text-led; several treatment cards rely on generic glyphs and the same molar image, so pages do not yet feel treatment-specific. There are large text-and-card stretches with little photographic proof or clinic character. Home sections for facilities, doctors, gallery, reviews, hours, emergency contact and map are absent or intentionally gated pending client-approved content. About, doctors, gallery and contact pages are deliberately sparse while unapproved facts remain hidden.

The implementation batch aligns shared tokens with the Smilix palette and uses the supplied Gemini banner as the home hero background, with separate desktop/mobile fallbacks and an approval-gated preview in site settings. It is generated brand illustration, not documentary evidence of the clinic. The desktop crop now favors the entrance so the floating tooth does not cover most of the banner wordmark. A protected media library accepts image/GLB uploads, previews them to admins, gates public serving behind approval, and refuses to remove referenced assets. Uploaded files currently use local disk storage.

The 17 requested public route URLs were loaded: home, about, treatment listing, eight treatment details, doctor directory and one profile path, gallery, appointment, contact and privacy. Route loading is evidence of route availability only, not full acceptance of every page requirement.

## 3D and interaction findings

- Genuine Three.js / React Three Fiber loads local Blender-exported GLBs through `useLoader(GLTFLoader, url)` inside Suspense. The editable scene contains fifteen assets: hero tooth, implant, anatomy, crowns/bridges, filling, extraction, braces, clear aligner, complete dentures, laser equipment, pediatric anatomy, scaling instruments, teeth whitening, treatment chair and examination instruments. Each has a WebP fallback.
- Playwright loaded mapped GLBs on all eight treatment routes; the braces page rendered both braces and aligner canvases. Reduced-motion emulation loaded the two WebP fallbacks with no canvas. The homepage loads the hero tooth GLB on desktop. Implant pause/explode/hotspot/zoom/reset controls were tested in the earlier pass; the Brackets hotspot description was exercised in this pass.
- All fifteen Blender assets use locally modeled geometry and PBR materials; they are educational illustrations rather than clinically approved models. Texture maps and reviewed surface detail remain limited, and all models need dental review before publication.
- Playwright loaded the crowns/bridges, filling and extraction model pages with an R3F canvas; Pontic and Forceps buttons updated accessible hotspot descriptions. Their GLB and WebP endpoints returned HTTP 200. Reduced-motion on the filling page selected its static fallback with no canvas.
- The implant grid initially overflowed at 390 px. `min-width:0` and bounded grid tracks fixed it; Playwright found no page overflow at 320, 390, 768 or 1440 px. This does not replace testing on physical devices or low-memory GPUs.
- Scroll-triggered lazy loading remains. Drag/touch rotation and forced no-WebGL behavior were not separately tested. The WebGL error boundary and reduced-motion static fallbacks exist.
- Added hero parallax, section reveal observers, route entrance transitions, perspective treatment-card hover, and gallery image/lightbox transitions. These are restrained CSS/DOM effects rather than advanced scroll-controlled 3D choreography. Reduced-motion CSS disables them. Pointer tilt off-center, touch equivalence and gallery behavior with approved images remain to verify.
- A full-page screenshot can show a static fallback in the off-screen section; this is expected lazy loading, not evidence that no 3D code exists.

## Responsive and performance observations

Playwright checked all 17 public routes and the unauthenticated admin login at 320, 375, 390, 768, 1024, 1440 and 1920 CSS pixels: 126 route/width checks and no horizontal overflow. An authenticated dashboard pass at those same seven widths initially found page overflow at 320/375/390 px; the admin heading and calendar header now wrap on mobile, and all seven widths pass. The table remains intentionally horizontally scrollable inside its wrapper and the calendar scrolls inside its own panel. Calendar-open and CMS-tab states were also checked at 320 px. These were viewport resizes, not real-device tests; every CMS form/modal at all widths and assistive-technology behavior remain unverified.

The appointment-detail dialog was checked with a disposable admin fixture: focus enters the dialog, Shift+Tab stays within it, Escape closes it, and focus returns to the opener. CMS tabs passed ArrowLeft/ArrowRight/Home/End navigation with focus and selected state kept in sync and a labelled tabpanel. At 320 px, the appointment table wrapper accepted keyboard focus, showed its visible focus ring, scrolled horizontally and did not expand the page. Test fixtures and admin page snapshots were removed after the runs.

Fifteen GLBs total 3.16 MB; the largest is 570 KB. Fifteen WebP fallbacks total 333 KB; the largest is 42 KB. Playwright found no horizontal overflow at 390, 768 and 1440 px on treatment routes and all 15 mapped models loaded. A warm local home navigation sample recorded TTFB 18 ms, DOM content loaded 59 ms, load 82 ms and 32 KB transfer; the hero GLB was cached, so this is not a cold or production measure. Lighthouse remains unavailable; real-device GPU frame rate, model decode and production latency are unmeasured.

## Recommended visual work

1. Use client-approved photography and treatment-specific illustrations to give home, about, treatment, doctor and gallery pages a recognizable clinic identity.
2. Obtain dental review for all educational models and approved clinical images before publication; add texture maps and clinical labels where reviewed.
3. Add scroll choreography and route transitions only after checking mobile frame time and honoring reduced motion.
4. Complete responsive coverage on all public routes and admin at all seven requested widths; inspect navigation, dialogs, forms, calendar and tables.
5. Run keyboard/focus, screen reader, contrast and failure-state audits. Verify the no-WebGL fallback separately from reduced motion.

Feature-level evidence/statuses are in `MASTER_FEATURE_CHECKLIST.md` under PUB, 3D and OPS IDs.

## Interaction follow-up — 13 December 2026

An isolated local Playwright pass tested all eight treatment routes. Each first interactive model rendered a canvas, exposed three accessible part buttons, and responded to hotspot selection, rotation pause/resume, zoom and reset. Network requests for the mapped GLB assets returned HTTP 200. With animation paused, a desktop drag on the root-canal canvas changed the rendered pixels.

Reduced-motion behavior was retested at a simulated 390×844 touch viewport. The root-canal scene used its static WebP with no canvas; selecting a labeled hotspot updated a live description, zoom changed scale, and reset restored the image and cleared selection. Appointment links remained available and the page did not overflow. The fallback controls avoid reintroducing rotation in reduced-motion mode.

The authenticated admin matrix with 48 synthetic appointment fixtures exposed a 4px overflow at 320px: the treatment filter select widened to the long option label. Adding `min-width:0; max-width:100%` to admin filter inputs/selects fixed it. After the fix, admin document width stayed within viewport width at 320, 375, 390, 768, 1024, 1440 and 1920 CSS pixels; search, pagination and dialog focus return passed at 320px. This remains simulated browser evidence. Dynamic clinician detail, all CMS editor states at each width, physical hardware/GPU, forced WebGL failure and manual screen-reader/contrast checks remain open.

Selected browser contrast measurements found `--muted` text at 4.16:1 and section-counter text at 2.67:1 on the pale teal section surface. Updated both to `#586f7c`. Measured rendered pairs afterward included home intro 5.11:1, treatment-card copy 5.28:1, about hero copy 4.80:1, footer copy 8.12:1, and the large CTA accent 4.50:1. The hero uses a photographic gradient, so this sampling does not certify its every pixel; run a full contrast tool/manual review when one is available.
