# INR 0 internship demonstration ? current deployment guide

**Requested Vercel single-project alternative (pending confirmation):** see VERCEL_SERVICES_GUIDE.md and root vercel.json. Two services, one domain, web-to-api runtime binding; no worker/email. Hobby eligibility and hosted verification remain open. Existing Netlify/Render free profile is retained separately.

**Budget: INR 0. Review only: nothing deployed, provisioned, purchased or sent externally.** Use synthetic information and label the site as an internship demonstration, not a live clinic booking service. No payment details, automatic upgrades/recharges, paid add-ons, paid domains, worker or artificial keep-alive traffic. Production acceptance remains separate; this does not establish clinical/client approval or production readiness.

## Concrete free-only architecture

| Component | Selected free service | Eligibility / restrictions checked 18 December 2026 |
|---|---|---|
| Next.js frontend | **Netlify Free**, provider netlify.app HTTPS domain | Supports Next.js App Router/SSR/middleware/rewrites using its maintained OpenNext adapter. Official Netlify Free introduction permits commercial as well as personal projects. Current credit-based Free plan has **300 credits/month**, hard limit, no auto recharge; builds, compute/gateway requests and bandwidth consume credits. At the limit projects pause; other projects in that account can pause too. No card or paid feature is required for this proposal. Actual account eligibility/adapter deployment is not yet tested. |
| Conditional frontend alternative | **Vercel Hobby**, provider vercel.app HTTPS domain | Vercel restricts Hobby to personal/non-commercial use. An independently presented student/portfolio demonstration may qualify, but internship/client work is not automatically eligible. Do not use Hobby as an operational clinic/client deployment or invent eligibility. If unsure, use the selected Netlify Free plan. Its terms permit the commercial-use case that makes Hobby uncertain. |
| API | **One Render Free Web Service**, provider onrender.com HTTPS domain | Node API can use Atlas/Cloudinary. Sleeps after **15 minutes** without inbound traffic; wake-up takes about a minute. Workspace gets **750 free instance-hours/month** shared across free services. Monthly bandwidth/build limits apply. Without a payment method, exceeding relevant allocations suspends service/builds rather than authorizing charges. Free web service disk is ephemeral; SMTP 25/465/587 is restricted. No worker, second Render web service, Redis, disk or cron. |
| Database | **MongoDB Atlas Free cluster (formerly M0)** | Choose Free explicitly, not Flex/trial/Dedicated. About **0.5 GB storage including indexes**, shared compute, one Free cluster per project; read/write/network/connection limits apply (100 operations/sec and 500 connections documented). Can pause after 30 days with zero connections. Do not assume production backup/PITR/SLA: general native recovery acceptance is not established; free backup private preview is not a guaranteed account entitlement. |
| Uploaded media | **Cloudinary Free Image/Video API allocation** | **25 monthly credits**, shared across resources; not 25 GB plus independent unlimited transformation/bandwidth allocations. Official FAQ allows production use within the free allowance and says no financial details are needed. Keep existing authenticated-upload/signed server delivery and CMS approvals; no paid ACL/cookie-token premium extension or paid add-on needed. Monitor quota and stop uploads/delivery testing if exhausted rather than upgrading. |
| Email / worker | **None** | Explicitly disabled. No SMTP account or test inbox is required. Worker source remains in the repo, but it is absent from the active Blueprint and must not be started. |

Official evidence: [Netlify Free eligibility](https://www.netlify.com/blog/introducing-netlify-free-plan/), [current credit-plan limits](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/), [Netlify pricing/pausing](https://www.netlify.com/pricing/), [Next.js support](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/), [Vercel Hobby terms](https://vercel.com/legal/terms), [Render Free limits](https://render.com/docs/free), [Atlas Free limits](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/), [Atlas pricing](https://www.mongodb.com/pricing), [Cloudinary Free FAQ](https://cloudinary.com/documentation/developer_onboarding_faq_free_plan), [Cloudinary allocation](https://cloudinary.com/pricing), [media access controls](https://cloudinary.com/documentation/control_access_to_media). The older Netlify introduction is used for commercial eligibility, not its superseded usage allowances; current credit docs determine limits.

No account/provider entitlement or signup flow has been accessed. If a provider asks this account for payment verification, offers only a paid tier, requires an unavailable feature or cannot guarantee a zero-charge cap, **stop**; do not enter payment details or accept an upgrade. Use an eligible no-card Free account if the provider permits it, or leave that step blocked and revisit a free alternative. Never create multiple accounts/services to evade quotas. Do not attach this demo to an existing billable workspace or change another project's billing without permission.

## Configuration files and exact commands

`render.yaml` is now **one plan: free API only**. No SMTP settings, workers, disks, seeding hooks or automatic deploys. The unapproved former setup is archived separately in render.paid-reference.yaml and PAID_DEPLOYMENT_REFERENCE.md; never apply them for this demo. Worker source and retry/fencing tests are preserved for future explicit authorization.

Netlify project settings: repository base **.** (root), package directory **apps/web**, Next.js framework, publish **apps/web/.next**. Use the root netlify.toml. Netlify's managed install uses npm/root lockfile and NPM_FLAGS=--include=dev; final build runs `npm ci --include=dev && npm run build -w apps/web` to enforce the lockfile. It may perform managed installation first. Allow its maintained OpenNext adapter; do not use static export or deploy only public/ because booking/admin need SSR/runtime routes. No plugin version/dependency was added or pinned. Actual cloud adapter conversion remains a deployment smoke check.

| Service | Directory | Build/install | Start |
|---|---|---|---|
| Netlify Free | Repo root; package apps/web | `npm ci --include=dev && npm run build -w apps/web` | Managed Next/OpenNext runtime; no separate Node start command. |
| Conditional Vercel Hobby | Project Root Directory apps/web; enable outside-root source files | Install `cd ../.. && npm ci --include=dev`; build `cd ../.. && npm run build -w apps/web` | Managed Next runtime; no output-directory override. Confirm Hobby eligibility first. |
| Render Free API | Repo root (`rootDir: .`) | `npm ci --include=dev && npm run build -w apps/api` | `node apps/api/dist/index.js` |

Node major **24** is selected by engines/config. API consumes Render's injected PORT (normally 10000) and binds 0.0.0.0. Public URL is normal HTTPS without :10000. Health endpoint is /api/health. Empty fresh DB startup is supported without running a seeder; collection/index setup is awaited before serving. No separate shared package exists; do not build an invented dependency workspace or the API on the frontend.

Automatic Git builds/deploys are locked: Render autoDeployTrigger off; Vercel deploymentEnabled false; Netlify ignore=true. Netlify's ignore command returns zero and skips builds; **review/unlock it only for a later explicitly authorized manual deployment**, or use an explicitly authorized build hook (not blocked by ignore). Do not create hooks or trigger initial builds now. No artificial uptime ping/schedule is added; normal navigation/form requests may wake the API. Netlify Functions/gateway requests count against its free credits.

## Environment variables ? configure privately, never commit values

### Frontend (Netlify project; conditional Hobby uses the same public values)

| Name | Secret? | When / value |
|---|---|---|
| NODE_ENV | No | Platform build/runtime production; never set staging as NODE_ENV. |
| NODE_VERSION | No | Netlify build platform: 24. Vercel uses workspace engines 24.x. |
| NPM_FLAGS | No | Netlify build installation: --include=dev. |
| NEXT_PUBLIC_API_URL | Public | Before build: exact approved Render API HTTPS origin. Server public-data requests and gateway upstream use this; never the frontend's own origin (would loop). |
| NEXT_PUBLIC_SITE_URL | Public | Before build: exact approved stable netlify.app frontend origin (or eligible Hobby origin). |
| NEXT_PUBLIC_SITE_APPROVED | Public | false; keeps indexing disabled. |
| NEXT_PUBLIC_INTERNSHIP_DEMO | Public | true; build-time guard requires email disabled and site unapproved. No UI banner is displayed; backend safeguards remain active. |
| NEXT_PUBLIC_BOOKING_EMAIL_ENABLED | Public | false; booking and enquiry UI state email unavailable. |
| NEXT_PUBLIC_SAME_ORIGIN_API | Public | true; browser calls /api on the frontend, not the cross-site Render domain. |

netlify.toml and conditional vercel.json supply the four fixed public demo flags. Configure actual public origins in the hosting project environment, for build and functions/runtime where applicable. Rebuild after changes. No MONGODB_URI, JWT_SECRET, Cloudinary secret, admin password or SMTP credential belongs on the frontend or behind a NEXT_PUBLIC name.

### Render Free API

| Name | Secret? | Runtime requirement |
|---|---|---|
| NODE_ENV | No | production. |
| NODE_VERSION | No | Platform build/runtime 24.x. |
| PORT | No | Render supplies it; do not force a local preview port. |
| MONGODB_URI | **Yes** | Verified Atlas TLS URI selecting dedicated **smilix_internship** DB; API-specific least-privilege user, not local development/demo/production. |
| JWT_SECRET | **Yes** | Fresh random demo-only secret of 32+ characters; never reuse exposed credentials. |
| WEB_ORIGIN | No | Exact primary frontend HTTPS origin from NEXT_PUBLIC_SITE_URL. Browser Origin must survive gateway forwarding. No wildcard. |
| WEB_ORIGINS | No | Optional comma-separated exact additional HTTPS origins, such as one explicitly selected preview URL. Never use wildcard domains. A 403 from login means the browser Origin must be added here or made the primary WEB_ORIGIN, then the API redeployed. |
| API_PUBLIC_URL | No | Exact Render API HTTPS origin from NEXT_PUBLIC_API_URL. |
| TRUST_PROXY_HOPS | No | Explicit reviewed proxy-hop count, accounting for frontend gateway and Render edge. Verify actual X-Forwarded-For/IP handling after authorized deploy; do not blindly trust arbitrary forwarded headers. |
| MEDIA_STORAGE_PROVIDER | No | cloudinary. Production refuses local filesystem provider. |
| CLOUDINARY_CLOUD_NAME | Provider identifier | Approved Free product environment. |
| CLOUDINARY_API_KEY | **Yes** | Rotated provider API credential, API service only. |
| CLOUDINARY_API_SECRET | **Yes** | Rotated provider secret, API service only. |
| CLOUDINARY_FOLDER | No | smilix-internship-media (separate from genuine/production media). |
| BOOKING_EMAIL_ENABLED | No | **false**, explicitly. No notification worker or queue processing. |

Omit SMTP_* (including SMTP_TEST_RECIPIENT), test timing flags, local SMILIX_DEMO_MODE and test build-directory flags from hosted API. Explicit false disables SMTP parsing, so stale partial SMTP settings cannot prevent no-email startup; still remove them from this service. **Do not start the worker manually.** New appointments save acknowledgement=not-configured, attempts=0, no nextAttemptAt; there are no queued/retry/sending jobs to accumulate. Enquiries are simply saved in Mongo. Existing queues in other databases are not deleted or replayed; use a fresh dedicated target rather than restoring queued mail.

For later approved initial admin creation only: ADMIN_EMAIL, ADMIN_PASSWORD (secret, 16+ characters), ADMIN_BOOTSTRAP_TARGET=staging and ADMIN_BOOTSTRAP_CONFIRM=YES, then `node scripts/bootstrap-admin.mjs` from repo root after API build. Privately verify the URI selects smilix_internship; the target label does not validate the database name. Remove bootstrap secrets afterward. Free Render shell access is restricted; run this one-time script from an approved local machine with temporary Atlas network access and target-only credentials, not a seed/start/build hook. Do not reset a genuine account or print the password.

## Secure first-party gateway ? no paid custom domain

Browser API base becomes the frontend's own /api path. Next rewrites forward only to the configured Render origin; server-side public fetches still target Render directly. Host-only HttpOnly/Secure/SameSite=None/Path=/ cookies are returned to the frontend host and sent to its gateway, avoiding dependence on third-party cookies across netlify.app/onrender.com. JWT signing stays on the API, and client code never stores tokens in localStorage. Exact Origin/authorization, CORS, patient consent, allowed status transitions, partial unique booking-slot index, no-store private delivery and publication filters remain enabled.

Local real-gateway browser tests passed login and protected queue access. Actual Netlify adapter forwarding of Origin/Cookie/Set-Cookie and security headers must still be checked on its free URL before sharing. If it does not preserve them, stop and diagnose the adapter; do not disable Origin checks, Secure cookies, CMS approval or browser privacy. The eligible Hobby alternative can use the same Next rewrite. No account/domain purchase is needed by the design.

Cloudinary uploads stay authenticated; the API proxies approved public bytes only, and admin preview requires authentication. Anonymous draft media stays 404; protected preview stays 401. No upload persistence on Render disk. Existing educational WebPs remain static frontend assets. Prefer small permitted images to conserve credits/bandwidth; actual hosting request-body limits also apply. Do not enable paid ACL/add-on delivery features or make private uploads public to get around a provider issue.

## Cold start, safe retry and email wording

Render legitimately sleeps; it is not kept artificially warm. SSR/public GET requests are bounded to 8s, option/availability GETs to 10s. If the API is still waking, render the existing fallback/unavailable state and offer manual recovery. Form pages do not offer a full-page reload as their data retry action; keep the page open.

Form POSTs time out at 20s, show visible feedback, reset loading locks and keep entered data. Wait about a minute and retry unchanged values. A random per-submission request key is retained **only in page memory**; the API binds its hash to the validated payload and enforces a unique optional key index. A saved booking/enquiry whose response was lost is returned on retry rather than inserted twice. Changed payload reuse is rejected. Slot uniqueness and consent still apply. No automatic mutation retry, localStorage patient data or unbounded queue was added. Reloading/closing the tab intentionally loses in-memory inputs/keys; do not refresh during recovery. For an ambiguous submission after losing the tab, check the admin/reference instead of blindly submitting another enquiry.

Successful booking shows the saved reference, treatment/doctor/date/time and pending status. It explicitly states **email notifications are unavailable**. Contact success means Mongo persistence/admin inbox, not email. Local tests cover simulated 503/lost responses, preserved data, identical retry keys/references, concurrent replays, one saved record and zero queued notifications. Simulations are not a measurement of actual Render sleep/wake timing.

## Setup sequence ? future authorization required

1. Confirm the project is an internship demonstration with synthetic data and no clinic operational claims. Choose Netlify Free by default; use Vercel Hobby only after its non-commercial condition is genuinely satisfied. Resolve exposed credential revocation/history/repository-sharing issues privately before connecting the repo; never publish unsafe history merely to obtain a free plan.
2. Review/create only no-card Free accounts after explicit deployment permission. Reject paid trials, upgrades, add-ons, card requests and recharge toggles. Select provider subdomains, not a purchased domain. Confirm available account quotas before creating anything.
3. Choose Atlas **Free**, not Flex/Dedicated, and a supported region near Render. Create a dedicated DB user limited to smilix_internship with required collection/index migration permissions. Allow only required Render egress/temporary approved bootstrap IPs, not a guessed broad network rule. No worker user is needed. Do not load large sample databases or copy retained local demo/real patient collections.
4. Choose Cloudinary **Free**, no card/add-ons, and a separate folder. Configure rotated credentials only on API. Preserve all source rights, clinic/clinician review and draft privacy. Do not import fictional clinicians or mark genuine reference drafts approved automatically.
5. Agree the stable frontend origin and API origin. Configure/import **only render.yaml**, which contains one Free API, when separately authorized. Supply all secrets privately, email=false and exact frontend Origin. Initial sync/manual deploy can deploy despite automatic deploys being off: do not trigger now. Verify actual API URL/health, empty DB readiness and zero notification jobs.
6. Configure Netlify base/package/publish and public variables as above; unlock the review build guard only after permission and deploy manually. Netlify may keep a new project private until explicitly published. If the final alias differs, update API WEB_ORIGIN and frontend NEXT_PUBLIC_SITE_URL, then redeploy/rebuild the affected services. Keep indexing off. No automated upgrade or background wake-up task.
7. Bootstrap the separate admin privately. Use CMS approval controls for authorized demonstration content; keep unknown real contact/qualification/portrait/schedule fields empty/private. No approved treatment/schedule means the public booking flow should show unavailable; do not invent clinical approval. A controlled demonstration can use an explicitly reviewed illustrative treatment and test-only scheduling record, with optional doctor unselected; do not advertise fake staff as real.
8. On the actual free frontend URL, test health through /api/health, login/logout/expiry, exact Origin rejection, protected API denial, booking?one Mongo record/reference?admin confirmation, enquiry?one inbox entry, cold/retry handling and zero queued mail. Check anonymous draft/approved/private media and Cloudinary persistence across API restart. No emails, calls or WhatsApp messages. Keep screenshots synthetic and credentials out of evidence.
9. Check robots/meta/noindex, quotas and the frontend adapter's nonce CSP and cookie forwarding. Record PASS/FAIL/BLOCKED with actual evidence. Delete only disposable hosted smoke records; preserve both local previews and all 50 retained demo appointments. When free limits are reached, allow pause/suspension and resume next cycle rather than upgrading or gaming sleep policies.

## Local checks and outstanding limits

Commands from repo root: `python scripts/free-config-check.py`, `npm run typecheck`, `npm test`, `npm run build -w apps/api`, `node scripts/system-integration.mjs`, `node scripts/production-config-check.mjs`. The last builds the free frontend flags with test-only HTTPS origins and scans private canaries; it does not deploy. Browser regression: scripts/free-demo-fixtures.mjs + scripts/browser-free-demo.mjs on disposable local Mongo; its fixture stop endpoint removes only those test resources. No worker or outbound email is run.

Actual accounts/terms acceptance, Render cold start, cloud adapter conversion/cookie behavior, Atlas/Cloudinary Free entitlement and quota consumption remain hosted checks, not claimed completed. Free plans provide limited availability and cannot satisfy the earlier production email/HA/native-backup/performance launch gates. Those original 93 requirement statuses remain honestly unchanged; the deliberately no-email internship scope is not a paid-production deployment in disguise.


## Existing Render service: fix the reported build command

The 18 December hosted log uses `npm install && npm run build` at the repository root. That builds both workspaces, so Next.js fails without frontend production variables. The API compilation itself passed. The existing render.yaml already contains the correct API-only command, but a manually configured service needs its Dashboard settings updated (Settings > Build & Deploy):

- Root Directory: leave blank (repository root), or `.`.
- Build Command: `npm ci --include=dev && npm run build -w apps/api`
- Start Command: `node apps/api/dist/index.js`
- Health Check Path: `/api/health`
- Instance type: Free; no worker or paid disk.

Do not set NEXT_PUBLIC_API_URL on the API merely to make an unintended frontend build pass. Do not remove the frontend production validation. Keep the frontend deployed separately for this Render profile. The root Vercel Services proposal is an alternative platform profile, not a Render setting.

Configure existing API runtime variables privately: MONGODB_URI, JWT_SECRET, WEB_ORIGIN, API_PUBLIC_URL, TRUST_PROXY_HOPS, MEDIA_STORAGE_PROVIDER=cloudinary, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, and BOOKING_EMAIL_ENABLED=false. NODE_ENV=production. Use the exact approved frontend HTTPS origin for WEB_ORIGIN and the Render HTTPS origin for API_PUBLIC_URL; PORT is supplied by Render. No SMTP variables or worker. Health, Atlas access, cookies and Cloudinary still need actual hosted verification after an owner-authorized deploy. No hosted settings were changed by this local diagnosis.
