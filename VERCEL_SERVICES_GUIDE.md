# Vercel Services configuration — pending owner confirmation

The requested single-project profile is `vercel.json` at the repository root.
It has two services and one domain. It is prepared for review, not deployed.
Root Directory must be the repository root, not `apps/web`. Existing
`apps/web/vercel.json` is the older frontend-only alternative for a separately
hosted API; do not import that subdirectory for this profile. Do not combine it
with the Netlify/Render profile. The latter remains available as the free fallback.

## Decisions to confirm

- Service names: `api` (Express, `apps/api`) and `web` (Next.js, `apps/web`).
- Public routes: `/api/*` reaches `api`; all remaining paths reach `web`.
  Both receive public traffic. Application authorization still protects admin
  endpoints and private media. No service is exclusively internal in this proposal.
- Binding: `web` calls `api` using generated `SMILIX_API_URL`. The API does not
  call the frontend, so it has no binding. No worker/daemon is deployed.
- Budget eligibility: owner must confirm personal/non-commercial Hobby use.
  Preparing configuration does not establish that this clinic-branded internship
  meets that condition. If it is client/commercial work, retain the documented
  Netlify Free/Render Free alternative; no paid upgrade is authorized.

The service rewrite retains `/api` in the request path, matching existing Express
routes. Browser fetches use relative `/api/...` on the shared domain. Server
components call `apiUrl()` at request time; it resolves the binding lazily and
preserves any binding URL base path. It does not use a hardcoded Render host.
Builds and proxy/middleware never read the binding. The Next external API rewrite
is disabled in services mode to prevent a public-origin proxy loop.

## Builds and local verification

Use Node 24.x and the root lockfile. Each service runs these commands from its
own root, in an independent Vercel build environment:

| Service | Install | Build | Entrypoint |
|---|---|---|---|
| api | `cd ../.. && npm ci --include=dev` | `npm run build` | `src/index.ts` |
| web | `cd ../.. && npm ci --include=dev` | `npm run build` | Next.js detection |

The Express entrypoint already uses a supported port listener. Its startup awaits
MongoDB connectivity, production sample-data guards and index initialization.
No independent background process is added. The public health route is
`/api/health`; private media still passes through authenticated API routes.

From the repository root, after configuring a disposable development target:

```powershell
npm.cmd ci --include=dev
npm.cmd run typecheck
npm.cmd test
npm.cmd exec --yes --package=vercel@69.5.0 -- vercel dev --local --listen 3055
```

`--local` does not link a project or deploy. It injects bindings automatically.
Do not use a bare `vercel` command, which can deploy. Do not run this against the
retained demo database: the standard production/demo isolation rules still apply.
The reproducible fixture runner accepts an installed CLI entrypoint:

```powershell
node scripts/vercel-services-check.mjs '<installed-vercel-package>/dist/vc.js'
node scripts/production-config-check.mjs --services
```

The runner uses a unique `smilix_system_*` database, synthetic configuration and
port 3055, and drops only that database. It restores generated Next files. Local
CLI 69.5.0 detected both services but failed installing its builders on this
Windows host: `EPERM: operation not permitted, symlink` in `builders-vlt`.
WSL fallback inspection also returned `Wsl/E_ACCESSDENIED`. No system permissions
were changed. Rerun on Linux or an owner-configured Windows environment with
symlink permission; actual service routing/bindings remain unverified until then.
The production Next build without any binding variable passed independently.

## Environment configuration

Use project environment settings, separately scoped to Development/Preview/
Production. Configure only a dedicated Atlas staging/internship database and
approved content. Do not copy retained local demo patients or fictional clinicians.
Never store private values in Git, client variables or build output.

| Variable | Consumer / timing | Secret / value |
|---|---|---|
| `SMILIX_API_URL` | web functions, runtime only | Generated binding; **never set manually** |
| `NEXT_PUBLIC_VERCEL_SERVICES` | web, build/runtime | No; `true` in root config |
| `NEXT_PUBLIC_SAME_ORIGIN_API` | web, build/runtime | No; `true` |
| `NEXT_PUBLIC_SITE_URL` | web, build/runtime | No; exact stable approved HTTPS project origin |
| `WEB_ORIGIN` | api, runtime | No; same exact HTTPS origin, no wildcard |
| `API_PUBLIC_URL` | api, runtime | No; same shared HTTPS origin (without `/api`) |
| `MONGODB_URI` | api, runtime | Yes; dedicated non-local verified-TLS database |
| `JWT_SECRET` | api, runtime | Yes; unique random secret, at least 32 characters |
| `TRUST_PROXY_HOPS` | api, runtime | No; explicit platform-proxy setting; verify forwarding chain before acceptance |
| `MEDIA_STORAGE_PROVIDER` | api, runtime | No; `cloudinary` in root config |
| `CLOUDINARY_CLOUD_NAME` | api, runtime | Account identifier; configure privately |
| `CLOUDINARY_API_KEY` | api, runtime | Private credential |
| `CLOUDINARY_API_SECRET` | api, runtime | Secret |
| `CLOUDINARY_FOLDER` | api, runtime | No; dedicated single-segment folder |
| `BOOKING_EMAIL_ENABLED` | api, runtime | No; `false` in root config |
| `NEXT_PUBLIC_BOOKING_EMAIL_ENABLED` | web, build/runtime | No; `false` |
| `NEXT_PUBLIC_INTERNSHIP_DEMO` | web, build/runtime | No; `true`, safety guard requires email disabled and site unapproved. No UI banner is displayed. |
| `NEXT_PUBLIC_SITE_APPROVED` | web, build/runtime | No; `false` (noindex) |

Do not set `NEXT_PUBLIC_API_URL` in this profile. It remains required for the
external-host profile. No SMTP credentials, notification queue processor, paid
disk, daemon or artificial keep-alive is needed. Bookings/enquiries persist,
references remain visible and email is explicitly unavailable. JWT cookie,
same-Origin mutation, CMS approval and database uniqueness checks are unchanged.
Provision admin access securely through the existing owner procedure, not demo
credentials or a seed hook. Confirm the actual HTTPS proxy chain before choosing
`TRUST_PROXY_HOPS`; do not set it to `true` or relax Origin/auth checks to fix login.

Vercel project environment values are shared across services; binding values are
caller-specific. Keep secret names server-only, even though services share project
settings. Fixed non-secret no-email/noindex flags are in root `env`; do not
override them for this demo. Git deployments remain disabled pending confirmation.

## Acceptance after authorization

1. Confirm Hobby eligibility, service names, public routes and binding first.
2. Use repository Root Directory and the reviewed root JSON. Keep Git deployment
   disabled until an explicit deployment decision. No payment or upgrade.
3. Configure Atlas/Cloudinary and exact shared origins privately; no credentials
   in docs. Verify plan allowances and stop if the account requires payment.
4. Verify `/api/health`, frontend SSR through binding, and browser `/api` paths.
5. Login, verify HttpOnly/Secure cookie, reject anonymous protected routes, expire
   session and confirm recovery. Test actual proxy forwarding, not a guessed hop count.
6. Submit synthetic booking/contact; match saved reference/admin record; confirm
   no queued notifications. Retry a lost response with unchanged payload.
7. Verify approved images and anonymous denial of private media. Cloudinary stores
   uploads durably; do not select local filesystem storage in hosted mode.
8. Verify invalid origins, slot concurrency, unpublishing and restart persistence.
   Keep provider deployment evidence separate from the passing local checks.

Serverless rate limits remain per-instance (existing implementation), not a shared
distributed abuse budget. MongoDB connection counts, startup index work, function
duration, cold starts and provider quotas need real hosted measurement. No claim
of production readiness is made. Existing production acceptance totals stay unchanged.

## Official references checked 18 December 2026

- https://vercel.com/docs/services — Beta on all plans, separate builds, local CLI.
- https://vercel.com/docs/services/config-reference — per-service build/runtime keys.
- https://vercel.com/docs/services/routing — original path is preserved.
- https://vercel.com/docs/services/bindings — caller-side, functions/runtime only.
- https://vercel.com/docs/services/pricing — function limits and included requests.
- https://vercel.com/docs/plans/hobby — personal/non-commercial eligibility.
- https://vercel.com/docs/frameworks/backend/express — supported port-listener entry.
