# Submission checklist ? preparation only

Canonical owner inputs and exact staging steps: OWNER_ACTION_CHECKLIST.md and STAGING_SMOKE_TEST.md.

Current status: **69 VERIFIED / 13 PARTIAL / 11 BLOCKED; NOT READY for public deployment.** No item below is signed off by this preparation. Use synthetic review data and obtain explicit authorization before external publishing or infrastructure changes.

## Repository and URLs

| Item | Current evidence / owner entry |
|---|---|
| Configured repository remote | https://github.com/Sunilvishwa2003/smilix-dental-.git ? obtained from local Git configuration only; remote visibility, latest pushed revision and reviewer access unverified. No push performed. |
| Local preview | http://localhost:3000; API health http://localhost:4000/api/health. Local URLs are not reviewer-accessible hosted deployment URLs. |
| Approved staging web/API URLs | Pending owner provisioning and explicit authorization; require HTTPS origins. |
| Approved production web/API URLs | Pending all release gates and separate authorization. |
| Submission revision/tag | Pending review of the dirty working tree, secret/history remediation and authorized commit/submission. No history rewrite or deployment performed. |

- [ ] Owner rotates/revokes exposed Cloudinary and Atlas credentials, privately verifies revocation and authorizes required history remediation before repository sharing/pushing. Current source/build scans do not remove old history.
- [ ] Owner confirms repository visibility/access and exact submission revision; ensure ignored environment, backups, test output, credentials and private evidence are not committed.
- [ ] Owner supplies actual review URLs, target configuration and evidence of healthy HTTPS/API/DB, approval gates and private media. Never substitute test-only .invalid build origins as working deployment URLs.

## Reviewer access

- [ ] Provision a dedicated, synthetic-data review environment and its initial admin using the existing confirmation-gated bootstrap; do not reset a real/production account for a demonstration.
- [ ] Deliver the reviewer email and a unique temporary password through an approved password manager or separate protected channel. Put neither in README, screenshots, recording, Git, issue descriptions or this checklist.
- [ ] Communicate environment, authorized review scope, access-expiry time and contact for access problems separately. Verify invalid-login and expiry/privacy behavior in staging.
- [ ] Revoke the review account/environment when review ends using the owner's approved procedure. Do not rely on a shared permanent admin password.

## Evidence package

- [ ] Attach exact checklist totals/status definitions, TESTING_REPORT.md, PRODUCTION_READINESS_REPORT.md and REMAINING_ACCEPTANCE_MATRIX.md; label external/manual checks pending rather than passed.
- [ ] Select safe desktop/mobile screenshots from artifacts/all-tests-media-390.png, all-tests-media-1440.png and existing approved technical screenshots. Review every image for patient information, private drafts, credentials, tokens and browser-console/network leakage before sharing.
- [ ] Record a short demonstration using a disposable/synthetic environment: public navigation/static treatment images, doctor/treatment booking handoff, consent and pending reference, matching admin record, status management, draft/publication lifecycle, media privacy, Contact-to-inbox and recovery. Avoid showing email/phone fields or authentication input; pause/hide private screens. Clearly label test content.
- [ ] Store/share recording privately with a revision/date and reviewer access controls. A safe seven-route local public-page walkthrough now exists under artifacts/launch-demo-recording (see launch-demo-recording.json); it contains no patients or credentials and is not approved for sharing. The complete admin/booking/recovery demonstration described above and owner approval remain open.
- [ ] Include actual test evidence: unit/config tests, notification delay/failure receipt safety, SMTP live BLOCKED reason, canary/source scan, existing integration, local logical restore and retained asset/browser/provider evidence. Do not claim local restore proves Atlas recovery or SMTP acceptance proves inbox delivery.

## Outstanding approvals and release limits

- [ ] Complete human screen-reader, native zoom/contrast, physical-device, performance/security/staging and backup policy/restore evidence.
- [ ] Obtain client approval of clinic details, clinician identities/qualifications/schedules/photos, facility imagery, testimonials/consent, video sources/captions/rights and opening hours/emergency/map values.
- [ ] Obtain clinical review of the eight treatment pages and educational illustrations, final privacy/consent wording and retention policy.
- [ ] Supply complete SMTP configuration and an explicitly designated test recipient; retain independent delivery evidence if claiming received email.
- [ ] Review final known limitations and rollback/operational ownership. Only after separate explicit authorization may an operator stage or deploy. This checklist is not that authorization.
