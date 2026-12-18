# Manual review checklists (not performed)

All boxes below are intentionally unchecked. Reuse automated evidence from TESTING_REPORT.md as preparation, not proof of a human review. For each run record reviewer/date, app revision, route, actual browser/device/assistive-technology version, expected/actual outcome, PASS/FAIL/BLOCKED and an evidence link. Use disposable synthetic data; no real patient details in captures.

## Screen-reader and keyboard review ? OPS-05

- [ ] Run an actual Windows NVDA/Chrome or Firefox session and an actual VoiceOver/Safari session where supported. Record versions and speech output observations; do not mark complete from Axe alone.
- [ ] Home, About, Treatments/list and each detail, Doctors/list/profile, Gallery, Contact, Booking and Privacy: skip link, named landmarks, logical one-h1 hierarchy, descriptive links, image alternatives and reading order match the visual page.
- [ ] Complete Booking without a mouse: treatment and doctor preselection, optional clinician, date/available time, fields/consent, Back/Continue, pending reference/review. Hear step changes, required/invalid fields, related errors and availability/loading/error/status messages. Verify failed submission retains values and no false email-delivery announcement.
- [ ] Contact: invalid errors are associated/read, API failure/retry is announced, entered values persist and success is read once.
- [ ] Authenticated staff: login/logout/expiry, overview, search/filters/pagination, details, status/reschedule/manual booking, CMS tabs/edit/save, media, enquiry and settings reading/focus order. No protected details after expiry.
- [ ] Gallery and staff dialogs: focus enters, stays contained through Tab/Shift+Tab, Escape closes where supported and focus returns to the trigger or documented fallback. Labels/status changes are announced.
- [ ] Review Axe incomplete contrast on photo overlays/pseudo-elements, focus/hover/error/disabled states, icons and real video caption requirements. Measure actual surfaces; do not treat incomplete nodes as passes.
- [ ] Test native browser 200%/400% zoom, text enlargement, reflow at 320 CSS px, visible focus, long labels/errors and reduced motion. Record clipping or hidden actions. CSS simulation is not native zoom evidence.

## Physical devices ? OPS-03 / 3D-12 / OPS-06

- [ ] Use actual iPhone/iOS Safari and Android/Chrome (record model, OS, viewport, browser and network), plus actual desktop browsers. Emulation alone does not close this row.
- [ ] Check required seven CSS widths 320/375/390/768/1024/1440/1920 where applicable, then physical portrait/landscape and dynamic address bar/virtual keyboard behavior.
- [ ] Open navigation, all card/detail links, booking/contact inputs, date/time selection, consent and confirmation. Verify usable touch targets and no hidden buttons, page overflow or image distortion.
- [ ] Staff filters/table horizontal region, dialogs, CMS disclosure groups, media assignment and long error states remain operable. Sensitive fields never appear in unsafe screenshots.
- [ ] Slow/offline/reconnect with actual network changes: no endless disabled action, value loss, duplicate submit or false success. Review nested CMS/editor/dialog empty states, not just templates.
- [ ] Homepage hero only: low-memory/no-WebGL/lost-context fallback, reduced motion, drag/touch where exposed, real decode/frame cost and thermal/battery behavior. Do not reintroduce retired treatment viewers/cards.

## Client approval ? PUB-18/20/21/23/24/25/26, OPS-11/12

- [ ] Approve hospital introduction, mission and vision with a named client reviewer/date; distinguish drafts from approved public text.
- [ ] Confirm exact legal/display clinic name, address/landmark wording, postcode, phone, WhatsApp, displayed email versus business email, map pin/directions and clinic-specific emergency instructions. Resolve reference-source differences in CMS before publication.
- [ ] Confirm displayed opening hours/timezone separately from bookable clinic weekdays/slots and each clinician's consultation schedule. Resolve Sunday-open reference hours versus Sunday-closed booking configuration explicitly; do not infer one from the other.
- [ ] Reconcile all seven draft clinicians with actual approved identities/roles/qualifications/specializations/registration, available days and portraits. Leave unknown qualifications/experience/biographies/schedules empty. Founder/leadership stays non-bookable without confirmed clinical status.
- [ ] Supply original client-owned facility/profile imagery, verified descriptions and rights/consent records. Identify generated illustrations as educational; never label generated art as an actual clinic photograph.
- [ ] Review actual testimonial quotes, dated consent/private provenance and editorial approval. Verify withdrawal instructions; keep unconsented/legacy entries hidden.
- [ ] Supply actual video URLs, approved thumbnails, titles/order, rights and captions/transcripts where needed. A disposable playback clip is not clinic content. Missing sources remain unpublished/unplayable.
- [ ] Record approval by field/record/media ID, reviewer/date and source. Publish only approved values through existing CMS controls, then verify the next public request. This document confers no approval.

## Clinical review ? OPS-11 / 3D-05/08

- [ ] Qualified reviewer signs each of the eight treatments: dental-implants, root-canal, teeth-whitening, braces-aligners, smile-makeover, kids-dentistry, cosmetic-dentistry and tooth-extraction.
- [ ] Review descriptions, potential benefits, process, suitability, risks/limitations, alternatives and treatment-specific FAQs for accuracy, balance, plain language and absence of guarantees/unsupported outcomes. Clarify that content is educational, not individualized diagnosis.
- [ ] Review static illustrations and retained homepage/shared assets for anatomy, instrument shape, cross-sections, restorative relationships, clear-aligner visibility, orientation and misleading simplifications. Record required revisions against asset IDs; technical Blender import is not clinical approval.
- [ ] Review urgent-care wording, assessment/referral boundaries, pediatric messaging, consent/privacy and follow-up wording with clinic leadership. Do not invent emergency instructions or qualifications.
- [ ] Resolve original material/camera/3D-card baseline scope explicitly: treatment cards/details are image-only by user instruction. Preserve all 93 IDs and counts until a separately approved baseline change; do not restore obsolete controls to satisfy a retired criterion.
- [ ] Approve final revision/date and re-review any later medical copy or illustration edits. Keep pending material unpublished until then.
