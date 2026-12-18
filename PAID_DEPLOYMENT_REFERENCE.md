# UNAPPROVED PAID ARCHIVE ? not the current internship deployment

The user has rejected paid resources. Nothing in this archived proposal is approved. Use FREE_DEPLOYMENT_GUIDE.md and the free-only render.yaml instead. Worker source is retained for a future separately authorized project.

# HTTPS staging configuration ? Vercel + Render + Atlas + Cloudinary

Review preparation only, 18 December 2026. **No deployment, account change, paid resource, external email, credential rotation or approval is authorized/performed.** Actual URLs, account access, plan approval and secret configuration are missing. Local checks cannot establish hosted behavior. Master totals remain 69 VERIFIED / 13 PARTIAL / 11 BLOCKED / 0 NOT STARTED.

## Exact monorepo commands and roots

The repository contains exactly two npm workspaces: apps/web and apps/api. There is **no shared-package workspace**, packages directory, Turborepo or extra shared build step. Reusable frontend files are already inside apps/web. Do not invent a shared-package build; if one is added later, declare its workspace/dependency graph and build it before consumers. The root package-lock.json locks both workspaces.

| Target | Working directory / project setting | Install | Build | Start / routing |
|---|---|---|---|---|
| Vercel Next.js | Project **Root Directory = apps/web**; framework Next.js; **Include source files outside Root Directory in Build Step = enabled** | apps/web/vercel.json: `cd ../.. && npm ci --include=dev` | `cd ../.. && npm run build -w apps/web` | Vercel's managed Next.js runtime; no custom start command and no output-directory override. Local equivalent from repo root: `npm run start -w apps/web`. |
| Render Web Service | Repository root, `rootDir: .`; name smilix-staging-api | `npm ci --include=dev` | Combined Blueprint command: `npm ci --include=dev && npm run build -w apps/api` | `node apps/api/dist/index.js` |
| Render Background Worker | Repository root, `rootDir: .`; name smilix-staging-notifications | `npm ci --include=dev` | Same API build command | `node apps/api/dist/notification-worker.js` |

Both TypeScript and other build tooling are dev dependencies, so **include=dev is deliberate even with NODE_ENV=production**. Vercel builds only the frontend; the API/worker share compiled API modules without building the web app. Direct Node start avoids an npm signal wrapper. Node major **24.x** is pinned in root/workspace engines and matching lock metadata; Render NODE_VERSION also selects 24.x. Vercel selects the major and manages patch versions. Record actual build/runtime versions when staging is authorized (local checks: Node 24.12.0/npm 11.21.3). No dependency versions were changed.

apps/web/vercel.json has automatic Git deployments disabled. Root Directory is a Vercel **project setting**, not a vercel.json field. Enable outside-root source access for the explicit root install/build commands and shared lockfile. render.yaml now defines **only API and worker**; there is no duplicate Render frontend. Render automatic deploys and preview-environment generation are off. These switches do not prevent a manual/initial deployment or charge: do not import/sync either platform configuration before authorization. This template is for a new dedicated staging project; do not blindly apply renamed services/removal to an existing production Blueprint.

## Plans, support and cost before provisioning

The proposed API and worker use **0.5c-512mb** (legacy Starter), which supports both a web service and background worker. Background workers have **no Free compute plan**, run independently and receive no HTTP traffic. The worker intentionally has no PORT or healthCheckPath. No Redis service is necessary: the existing embedded MongoDB outbox is durable storage.

Checked 18 December 2026: budget **US$7/month per proposed Render service, approximately US$14/month combined compute** before taxes, usage, workspace/other charges. Owner must approve the account, region, plan and live dashboard quote before creation; sizing is a starting proposal, not measured capacity. A Free API is an optional owner trade-off, not selected here: free web services sleep and cannot send SMTP on 25/465/587; the worker must still be paid. Port 25 is blocked by Render generally, so choose authenticated SMTP 587 or 465 with provider-approved TLS settings.

For Vercel, Hobby is documented for personal/non-commercial use; **do not assume eligibility for a clinic/client project**. Owner should confirm eligibility or approve an appropriate team plan. Published Pro baseline is US$20/month with one deploying seat and usage credit; combined new Pro + proposed Render baseline is roughly US$34/month before other costs. Existing team subscriptions, additional seats, deployment-protection add-ons, Atlas tier/backups, Cloudinary, SMTP, domains, usage and taxes change the total. None are included in the Render estimate or provisioned here.

Sources: [Render compute plans](https://render.com/docs/compute-plans), [Render pricing](https://render.com/pricing), [Render free restrictions](https://render.com/docs/free), [Vercel pricing](https://vercel.com/pricing), [Vercel Pro](https://vercel.com/docs/plans/pro-plan), [Vercel monorepo roots](https://vercel.com/docs/monorepos/monorepo-faq), [Render monorepos](https://render.com/docs/monorepo-support), [Node on Render](https://render.com/docs/node-version), [Node on Vercel](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions). Account-specific entitlements have not been checked.

## Environment-variable tables

**Never paste values into Git, vercel.json, render.yaml, chat, shell history, screenshots or frontend NEXT_PUBLIC fields.** Configure in the named service's protected environment UI/secret manager. No private credentials belong on Vercel. Examples below describe roles/values, not actual owner configuration. All HTTPS origins must be absolute, without path/query/userinfo/wildcards.

### Vercel ? apps/web only

Use a **dedicated staging Vercel project** with a stable owner-approved origin. Its platform environment can be called Production while the application is only staging: NODE_ENV must still be production, never staging. Scope variables to that project's actual deployment environment; preview deployments need separate deliberate settings/access and are not automatically trusted by the API.

| Exact name | Secret? | Where | Build/runtime | Staging value / requirement |
|---|---|---|---|---|
| NODE_ENV | No | Vercel managed environment | Both | production; platform normally sets this. |
| NEXT_PUBLIC_API_URL | No, public | Staging Vercel project environment | Required before build; compiled client + SSR/proxy configuration | Exact final HTTPS Render API origin (custom API domain preferred for same-site cookies). No localhost or :10000 public URL. |
| NEXT_PUBLIC_SITE_URL | No, public | Same Vercel project/environment | Required before build; SSR/SEO/proxy | Exact approved stable Vercel staging origin/alias. |
| NEXT_PUBLIC_SITE_APPROVED | No | Same Vercel project/environment | Build and runtime | Explicit false. Preserves robots/meta/noindex; record approvals remain separate. |

Output stays the framework default .next. Do not configure MONGODB_URI, JWT_SECRET, SMTP_*, Cloudinary credentials, ADMIN_PASSWORD or any renamed NEXT_PUBLIC secret here. Do not set SMILIX_TEST_DIST_DIR or SMILIX_DEMO_MODE for hosted staging. Changing a NEXT_PUBLIC origin/approval variable requires a **fresh Vercel build/deployment**, not just an API restart. VERCEL_URL/preview URLs are not automatically substituted or allowlisted by this application.

### Render API ? Web Service

| Exact name | Secret? | Where | Build/runtime | Staging value / requirement |
|---|---|---|---|---|
| NODE_ENV | No | API environment / Blueprint | Both | production. |
| NODE_VERSION | No, platform setting | API environment / Blueprint | Build/runtime toolchain | 24.x. |
| PORT | No, platform injected | Render Web Service | Runtime | Let Render supply it (normally 10000). Existing code consumes PORT and binds **0.0.0.0** outside explicit local demo mode. Do not hardcode 4000 in hosted commands. |
| MONGODB_URI | **Yes** | API secret setting | Runtime only | Atlas URI explicitly selecting **smilix_staging**, verified TLS; separate API staging user/network access. Must not target development/demo/production. |
| JWT_SECRET | **Yes** | API secret setting | Runtime only | New unique random staging-only secret, at least 32 characters; never reuse exposed/development credentials. |
| WEB_ORIGIN | No, exact allowlist | API environment | Runtime | Exact approved Vercel staging HTTPS origin, matching NEXT_PUBLIC_SITE_URL. No wildcard, trailing path or arbitrary preview domains. |
| API_PUBLIC_URL | No | API environment | Runtime | Exact final HTTPS API origin, matching NEXT_PUBLIC_API_URL. |
| TRUST_PROXY_HOPS | No | API environment | Runtime | Explicit integer from actual Render/proxy path; **do not guess**. Direct Render commonly starts review at one hop, but extra CDN/proxies require validating forwarded headers/IPs. Blueprint now prompts instead of silently assuming 1. |
| MEDIA_STORAGE_PROVIDER | No | API environment / Blueprint | Runtime | cloudinary required; production rejects local provider. |
| CLOUDINARY_CLOUD_NAME | Provider identifier, not password | API environment | Runtime | Approved Cloudinary account. |
| CLOUDINARY_API_KEY | **Yes** | API secret setting | Runtime | Rotated staging provider credential. |
| CLOUDINARY_API_SECRET | **Yes** | API secret setting | Runtime | Rotated provider secret. |
| CLOUDINARY_FOLDER | No | API environment / Blueprint | Runtime | smilix-staging-media, or owner-approved separate single-segment folder. |
| BOOKING_EMAIL_ENABLED | No | API environment / Blueprint | Runtime | Explicit false initially. Change to true only after worker, SMTP/test-inbox approval and smoke readiness; restart/redeploy API. |

No SMTP credentials on API; it atomically saves appointments/outbox state and returns the pending reference. No local media disk is required or trusted for persistence. Cloudinary uses authenticated provider objects; public delivery still checks MediaAsset.approved, private preview requires admin, and responses stay no-store. Do not expose signed provider URLs or bypass CMS gates.

### Render worker ? Background Worker

| Exact name | Secret? | Where | Build/runtime | Staging value / requirement |
|---|---|---|---|---|
| NODE_ENV | No | Worker environment / Blueprint | Both | production. |
| NODE_VERSION | No, platform setting | Worker environment / Blueprint | Build/runtime toolchain | 24.x. |
| MONGODB_URI | **Yes** | Worker secret setting | Runtime | SAME smilix_staging database as API, separately scoped user with appointment/outbox read/update permissions; worker does not create indexes. Never development/demo/restored data without queue reconciliation. |
| SMTP_HOST | No credential, operational setting | Worker environment | Runtime | Provider-approved TLS host. |
| SMTP_PORT | No | Worker environment / Blueprint | Runtime | 587 STARTTLS default, or approved 465 implicit TLS; never port 25. |
| SMTP_FROM | Operational sender address | Worker environment | Runtime | Verified/approved sender. |
| SMTP_USER | **Yes** | Worker secret setting | Runtime | Provider login. |
| SMTP_PASSWORD | **Yes** | Worker secret setting | Runtime | Provider app-password/token; not an inbox account password unless provider explicitly requires it. |

Worker needs **no JWT_SECRET, WEB_ORIGIN, API_PUBLIC_URL, TRUST_PROXY_HOPS, PORT or Cloudinary credentials**. Existing config no longer inherits API-only proxy requirements. Preserve the polling worker, 120s claim lease, token fencing, three safe attempts, 30s/60s retry delays, finite send timeouts and ambiguous-result quarantine. Blueprint grants 90s shutdown; verify actual hosted SIGTERM behavior. Do not replace with fire-and-forget Vercel work or request continuations. Worker readiness/log + protected queue metrics need owner monitoring; no HTTP health endpoint is expected.

### One-time/verification-only values

| Exact name | Secret? | Where | Timing |
|---|---|---|---|
| ADMIN_EMAIL | Private operator identifier | Approved one-time API bootstrap environment | Runtime of scripts/bootstrap-admin.mjs only; use staging-specific account. |
| ADMIN_PASSWORD | **Yes** | Protected one-time bootstrap secret | Runtime; privately chosen 16+ characters. Remove after provisioning; no seed/reset of real admins. |
| ADMIN_BOOTSTRAP_TARGET | No | Bootstrap environment | staging. |
| ADMIN_BOOTSTRAP_CONFIRM | No, explicit action flag | Bootstrap environment | YES only for separately approved one-time bootstrap. |
| SMTP_TEST_RECIPIENT | Private designated inbox | Guarded verification runner/operator secret environment | Required before external synthetic notification test; not an automatic worker recipient restriction or delivery proof. |

**Omit** SMTP_ALLOW_INSECURE_LOCAL, NOTIFICATION_TEST_FAST, SMILIX_SYSTEM_TEST, SMILIX_TEST_DIST_DIR and SMILIX_DEMO_MODE on all hosted services. Do not run development/demo importers or seed scripts in build, startup or deploy hooks. Initial admin command from repo root after API build is `node scripts/bootstrap-admin.mjs`; it refuses an existing admin. Account/DB target must be privately confirmed before running.

## Staging boundaries and cross-origin authentication

Atlas target is a new **smilix_staging** database with separate users and reviewed network/TLS rules, not a copy of smilix_development/smilix_demo_local. Confirm the selected database privately before initial service startup. The API/worker marker gates refuse known sample/seed data; this does not detect every unmarked historical record. No test patients, real-reference roster, fictional clinicians or local demo records are automatically imported. CMS data stays draft until its existing approval process is satisfied; empty staging directories are expected initially. Actual smoke mutations use explicitly approved disposable records and the designated inbox, not real patients or automatic publication of reference drafts.

Existing auth design is preserved: browser requests use credentials:include; API CORS permits exactly WEB_ORIGIN with credentials; cookie-authenticated mutations require exact Origin; production session cookie is **HttpOnly, Secure, SameSite=None, host-only, Path=/**. Login/logout now share one tested cookie-options helper; no wildcard CORS, token-in-localStorage change or disabled protection was added.

Cross-origin is not the same as same-site. A *.vercel.app frontend plus *.onrender.com API is cross-site; **third-party-cookie restrictions can block login persistence despite correct CORS/SameSite=None**. Preferred owner decision: custom sibling staging domains under a domain the owner controls, served by Vercel and Render respectively. The frontend still uses its exact approved Vercel-hosted origin. If default cross-site domains are chosen, explicitly test normal Chrome, Safari and Firefox settings on those exact URLs. Treat failed/blocked cookies as a staging blocker; do not weaken security. A same-origin API proxy/auth redesign would be a separate reviewed change, not assumed here. Local unit/integration and earlier mocked-HTTPS browser tests do not establish deployed cross-site support.

Keep NEXT_PUBLIC_SITE_APPROVED=false, robots/meta/X-Robots-Tag noindex and admin permanently noindex. Indexing restrictions are not access control. Owner must configure an appropriate staging review-access policy/deployment protection and understand it does not automatically protect the separate Render API. Final client/clinical/media/privacy approvals and production access remain separate release gates.

## Deployment sequence ? execute only after authorization

1. Owner approves accounts/projects/repository access, reviewed revision/branch, costs, regions, stable web/API origins and same-site/cookie strategy. Resolve exposed Atlas/Cloudinary credential revocation/history access before sharing. API and worker must be in the intended region; choose Atlas connectivity/roles and backup policy. Do not import the Blueprint into an existing production project blindly.
2. Prepare a dedicated Vercel staging project/settings (apps/web root + outside-root source access, Next.js, Node 24.x) and agree its stable HTTPS alias/custom domain. Keep Git auto-deploy off. Determine the approved exact origin before API WEB_ORIGIN configuration; do not use every per-commit preview URL.
3. Owner provisions Atlas staging and Cloudinary privately. Configure API secrets plus planned exact origins, approved proxy hops and email=false. Manually create only the staging API if SMTP/worker cost is not yet approved. render.yaml containing both services will create both on an authorized initial Blueprint sync even though autoDeployTrigger is off; it is not an API-only provisioning shortcut.
4. Build/start API using the table commands. Verify actual HTTPS /api/health=200, DB readiness, clean target/index initialization and disabled email. Confirm actual Render hostname/custom API domain; correct API_PUBLIC_URL if it differs from the planned value, then restart/redeploy API. No frontend or queue data is stored in local Render disk.
5. Set the three NEXT_PUBLIC values on the dedicated Vercel staging deployment environment using the final API URL and stable web origin; manually deploy the reviewed frontend only when authorized. There is no Vercel API/worker service. Verify actual served web origin and HTTPS.
6. If the actual frontend origin differs, update API WEB_ORIGIN and redeploy/restart it. If public web/API origins change, update NEXT_PUBLIC_API_URL/NEXT_PUBLIC_SITE_URL and **rebuild/redeploy Vercel**, then retest CSP, media rewrite, CORS, login and exact Origin. Do not loosen CORS to make transient previews work.
7. Bootstrap the staging admin once through the protected environment/owner procedure; remove bootstrap secrets and deliver access privately. Verify actual cookie behavior before other authenticated mutations. Keep unknown client facts and media drafts private. Do not use the local demo seeder to fill a public staging site.
8. After SMTP/inbox authorization and paid plan approval, provision/start the background worker with separate DB/SMTP settings. Confirm ready/log + queue status; never poll a restored queue blindly. Keep API email=false until the operator is ready for the designated-recipient test. Then enable queueing, restart API, and perform controlled synthetic booking/notification tests. Provider acceptance and actual inbox delivery remain separate evidence.
9. Execute STAGING_SMOKE_TEST.md on the actual platform URLs, including restart persistence, protected/public media, CORS/cookies/expiry and enquiry inbox. Record revision, Node versions, roles/regions, PASS/FAIL/BLOCKED and sanitized evidence. Remove only expressly disposable verification records/media. Preserve local preview/demo data. Real staging/launch acceptance is not granted by this preparation.

## Validation and remaining owner inputs

Local: `python scripts/staging-config-check.py` (PyYAML 6.0.3, offline repository structure), `node scripts/staging-install-check.mjs` (isolated manifest-only offline install dry-run), `npm run typecheck`, `npm test`, `npm run build -w apps/api`, `node scripts/production-config-check.mjs` (guarded production web build and redacted canary scan). The empty-database startup regression `node scripts/staging-startup-check.mjs` now passes without any seeder: API ensures the empty media collection exists before inspecting legacy indexes (previous first boot failed with MongoDB NamespaceNotFound code 26). Health becomes ready with zero doctors, treatments and appointments; slot uniqueness indexes exist. The local test deliberately uses development mode for loopback Mongo, not a bypass of production Atlas/TLS safeguards. API staging role must permit collection/index creation and the reviewed legacy-index migration. No paid resource or external account validator was invoked. Do not run npm ci in the active preview workspace just to test installation: it removes node_modules; the isolated dry-run preserves live previews. Actual Linux/cloud install/entitlements remain a staging check.

Owner must provide: Vercel/Render team and project/repository access; exact approved origins/domain/cookie plan; approved paid service/region and budget decisions; Atlas smilix_staging users/connection/network configured in secret settings; private proof exposed credentials were rotated/revoked; Cloudinary account/folder/rotated credentials; approved SMTP host/port/sender/login and explicitly designated test inbox/authorization; secure admin handoff/access policy. Do not paste secrets into the repository or conversation. No external staging URL/account connectivity, actual cookie behavior, provider delivery, monitoring or production readiness is claimed.
