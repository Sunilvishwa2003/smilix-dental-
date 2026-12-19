# Current deployment configuration ? INR 0 internship demonstration

**Requested Vercel single-project alternative (pending confirmation):** see VERCEL_SERVICES_GUIDE.md and root vercel.json. Two services, one domain, web-to-api runtime binding; no worker/email. Hobby eligibility and hosted verification remain open. Existing Netlify/Render free profile is retained separately.

The paid proposal is **not approved** and is superseded. The active plan is **Netlify Free frontend + one Render Free API + MongoDB Atlas Free + Cloudinary Free**, using provider HTTPS domains. Vercel Hobby is an alternative only after confirming personal/non-commercial eligibility. No worker, SMTP, paid disk, paid custom domain or automatic upgrade belongs in this demo.

See [FREE_DEPLOYMENT_GUIDE.md](FREE_DEPLOYMENT_GUIDE.md) for exact commands, variable names, account setup, verified official terms, same-origin cookie gateway, no-email behavior and cold-start/quota limits. render.yaml is free-only; netlify.toml configures the primary frontend; apps/web/vercel.json is a conditional Hobby alternative. Automatic deployment/review locks do not authorize an initial/manual deploy. Do not enter payment details or enable recharges.

The API keeps booking references, validation, consent, Mongo slot uniqueness, authorization, approval gates and authenticated media. BOOKING_EMAIL_ENABLED=false saves acknowledgement=not-configured; no notification job is queued and no SMTP credentials are needed. Both forms show that email is unavailable. All browser API calls use the frontend's /api gateway, preserving HttpOnly cookies/Origin checks while avoiding cross-site-cookie dependence. New request keys make retrying an unchanged payload safe after a lost response. Entered values remain in memory during recoverable errors, not localStorage.

Paid configuration/source is separated in render.paid-reference.yaml and PAID_DEPLOYMENT_REFERENCE.md, explicitly unapproved. No worker code was deleted. Never apply those files for this budget.

Hosted accounts/entitlements and actual Netlify adapter deployment remain unverified; no deployment or provisioning performed. Normal local previews and all retained demo records are preserved. Original production checklist counts are unchanged; production email/worker/HA/native-backup requirements are not prerequisites secretly reintroduced into this deliberately limited internship demo.


## Existing Render service: fix the reported build command

The 18 December hosted log uses `npm install && npm run build` at the repository root. That builds both workspaces, so Next.js fails without frontend production variables. The API compilation itself passed. The existing render.yaml already contains the correct API-only command, but a manually configured service needs its Dashboard settings updated (Settings > Build & Deploy):

- Root Directory: leave blank (repository root), or `.`.
- Build Command: `npm ci --include=dev && npm run build -w apps/api`
- Start Command: `node apps/api/dist/index.js`
- Health Check Path: `/api/health`
- Instance type: Free; no worker or paid disk.

Do not set NEXT_PUBLIC_API_URL on the API merely to make an unintended frontend build pass. Do not remove the frontend production validation. Keep the frontend deployed separately for this Render profile. The root Vercel Services proposal is an alternative platform profile, not a Render setting.

Configure existing API runtime variables privately: MONGODB_URI, JWT_SECRET, WEB_ORIGIN, optional WEB_ORIGINS, API_PUBLIC_URL, TRUST_PROXY_HOPS, MEDIA_STORAGE_PROVIDER=cloudinary, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, and BOOKING_EMAIL_ENABLED=false. NODE_ENV=production. Set WEB_ORIGIN to the exact approved frontend HTTPS origin and API_PUBLIC_URL to the Render HTTPS origin; PORT is supplied by Render. WEB_ORIGINS accepts optional comma-separated exact additional HTTPS origins for explicitly selected preview URLs; wildcards are rejected. A 403 on login means the browser Origin is not in this API allowlist. Rebuild/redeploy the API after changing its environment. No SMTP variables or worker. Health, Atlas access, cookies and Cloudinary still need actual hosted verification after an owner-authorized deploy. No hosted settings were changed by this local diagnosis.


### Atlas SRV validation finding (deployed revision 45fa509)

The deployed databaseUri validator already accepts mongodb+srv with implicit TLS; tls=true is optional for SRV. The local configured SRV string has no explicit database path and reproduces the exact reported guard error without a network request. Set the Render MONGODB_URI database component to smilix_internship (after the real Atlas hostname and before any query), preserving privately configured encoded credentials. Do not set NODE_ENV=development, disable TLS/certificate verification, or weaken database isolation. The actual Render value was not read. See the databaseUri validation entry in TESTING_REPORT.md and artifacts/database-uri-validation-review.json. No validation implementation was changed because no implicit-TLS defect was confirmed.
