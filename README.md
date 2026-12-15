# Smilix Dental Multispeciality Hospital

Next.js public site and staff dashboard, backed by an Express and MongoDB API. This is a development build. Clinic contact details, opening hours, photography, doctor credentials, and treatment copy require client approval before public launch.

## Run locally

1. Install Node.js 24+, MongoDB, and dependencies with `npm install`.
2. Copy `.env.example` values into `apps/api/.env` and `apps/web/.env.local`. Replace the JWT secret and admin password. Use `smilix_development` for local data.
3. Run `npm run seed -w apps/api` to create the eight existing treatment records, five inactive treatment drafts awaiting clinical review, and a labelled sample clinician.
4. Run `npm run dev` and open http://localhost:3000. The API listens on http://localhost:4000.

The seed only writes to a database whose URI includes `development`, `localhost`, or `127.0.0.1`. It is idempotent. The admin account is created only when `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set.

Mobile and reduced-motion users receive a lightweight static tooth illustration in place of the animated hero scene. Reduced-motion treatment model fallbacks retain static hotspot, zoom and reset interactions. The source artwork was generated for this project and is saved as `apps/web/public/assets/molar-render.webp`.

The home hero uses the client-supplied generated Smilix banner as decorative artwork. Staff can change desktop/mobile banner asset paths and homepage SEO in the approved site settings. The admin includes a media library with MongoDB metadata, private drafts, approval controls and reference-protected removal. Development can use local storage; production is configured for Cloudinary. The live Cloudinary upload round trip is still blocked in the current environment, so verify it in reachable isolated staging before production. Generated clinic art must not be presented as a documentary facility photo.

Hosted admin accounts require one-time provisioning with `scripts/bootstrap-admin.mjs` after the isolated staging or production database is created. The development seed intentionally refuses hosted databases.

## Checks

`npm run typecheck`, `npm test`, `npm run build`. `node scripts/integration.mjs` targets the `smilix_development` database and creates test records; run it only against a disposable local development database. Isolated admin browser fixtures are available in `scripts/admin-appointments-fixtures.mjs` and `scripts/admin-cms-fixtures.mjs`; they create and remove uniquely named local test databases.

See [COMPLETE_PROJECT_AUDIT.md](COMPLETE_PROJECT_AUDIT.md), [MASTER_FEATURE_CHECKLIST.md](MASTER_FEATURE_CHECKLIST.md), [UI_UX_3D_AUDIT.md](UI_UX_3D_AUDIT.md), [MCP_INTEGRATION_REPORT.md](MCP_INTEGRATION_REPORT.md), [PRODUCTION_READINESS_REPORT.md](PRODUCTION_READINESS_REPORT.md), [DEVELOPMENT_BACKLOG.md](DEVELOPMENT_BACKLOG.md), and [TESTING_REPORT.md](TESTING_REPORT.md) for audit evidence, open work and release gates.
