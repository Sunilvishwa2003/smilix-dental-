# Development checklist

This implementation checklist describes existing work. For requirement-by-requirement verification status and release evidence, see [MASTER_FEATURE_CHECKLIST.md](MASTER_FEATURE_CHECKLIST.md).

- [x] Monorepo, MongoDB Mongoose schemas, indexes and development seed baseline
- [x] Eight treatment route slugs, responsive public pages and treatment details
- [x] Three.js / React Three Fiber scenes with static fallback; implant hotspot and reduced-motion behavior verified
- [x] Dental 3D asset pack deliverables present: 15 named model collections in `smilix-dental-models.blend`, 15 GLBs, 15 square 1024px WebP fallbacks, a 1600×900 hero render, and `ASSET_MANIFEST.json`; Blender 5.0.1 clean-scene import and mesh-normal checks recorded for all GLBs
- [x] Five-step appointment flow, validation, Asia/Kolkata timezone, persistence and active-slot uniqueness
- [x] Admin login/API authorization, appointment search/filter/status/calendar/details APIs
- [x] Protected CMS API baseline and management views
- [x] Approval-gated desktop/mobile homepage banner and SEO settings with local asset path validation and preview
- [x] Treatment CMS accepts validated local image paths; public treatment cards/details display supplied images with fallback; external URL rejected by integration test
- [x] Five unique additional dental service drafts in idempotent seed (inactive until clinical review)
- [x] CMS tabs support ArrowLeft/ArrowRight/Home/End, one tab stop and a labelled tabpanel; authenticated Playwright verified focus/selection behavior
- [x] Admin results table is keyboard-focusable on mobile, labelled for horizontal scrolling and shows a focus ring; authenticated Playwright verified at 320px
- [x] Explicit public approval gate for clinic settings and clinician profiles
- [x] Contact enquiry API and form
- [x] Typecheck, validation test, production build and API integration checks passed sequentially
- [x] Public route checks and a disposable Playwright booking completed; temporary record and sensitive test snapshot cleaned
- [x] All 17 public routes and unauthenticated admin login at all seven requested widths; reduced-motion/lazy 3D behavior
- [ ] Complete authenticated admin browser E2E; login/logout, search/status filter/calendar/details, keyboard dialog behavior, status update/cancel, manual appointment, reschedule/history, treatment draft create/edit, inactive doctor draft edit/public hiding, unpublished testimonial/gallery draft CRUD, clinic/site settings save/restore and contact inbox display have been exercised with disposable fixtures; doctor availability, settings edge validation, gallery uploads/storage, enquiry retention/delete and expiry/error paths remain
- [ ] Persistent media upload/library, image replacement and deletion (requires storage provider)
- [ ] Full authenticated admin responsive/accessibility review; dashboard and calendar-open layouts passed seven viewport widths after mobile flex-wrap fix, but all CMS forms/dialogs and screen-reader/contrast checks remain
- [ ] Approved clinic details, clinicians, medical content, photographs and testimonials
- [x] Rebuilt the extraction forceps, cleaning segment and neutral laser illustration. Regenerated the three corresponding fallbacks and verified the geometry after Blender import.
- [x] Verified the website hero motion and implant explode/reset controls, desktop and mobile hero image selection, and reduced-motion fallbacks across all treatment routes.
- [ ] Clinical and client approval of the draft dental illustrations.
- [ ] Live SMTP test, production MongoDB, backups/restore, Lighthouse and penetration tests
- [ ] Client approval and production readiness gates before deployment


- [x] Replaced the bulb-shaped homepage model with a sculpted molar and refreshed both hero fallbacks. Desktop visual evidence is in `artifacts/hero-molar-site.png`.
