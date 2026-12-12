# Development checklist

This implementation checklist describes existing work. For requirement-by-requirement verification status and release evidence, see [MASTER_FEATURE_CHECKLIST.md](MASTER_FEATURE_CHECKLIST.md).

- [x] Monorepo, MongoDB Mongoose schemas, indexes and development seed baseline
- [x] Eight treatment route slugs, responsive public pages and treatment details
- [x] Three.js / React Three Fiber scenes with static fallback; implant hotspot and reduced-motion behavior verified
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
- [ ] Reviewed compressed anatomical 3D models and premium motion specification
- [ ] Live SMTP test, production MongoDB, backups/restore, Lighthouse and penetration tests
- [ ] Client approval and production readiness gates before deployment

