# Smilix Dental Multispeciality Hospital

Next.js public site and staff dashboard, backed by an Express and MongoDB API. This is a development build. Clinic contact details, opening hours, photography, doctor credentials, and treatment copy require client approval before public launch.

## Run locally

1. Install Node.js 24+, MongoDB, and dependencies with `npm install`.
2. Copy `.env.example` values into `apps/api/.env` and `apps/web/.env.local`. Replace the JWT secret and admin password. Use `smilix_development` for local data.
3. Run `npm run seed -w apps/api` to create the eight existing treatment records, five inactive treatment drafts awaiting clinical review, and a labelled sample clinician.
4. Run `npm run dev` and open http://localhost:3000. The API listens on http://localhost:4000.

The seed only writes to a database whose URI includes `development`, `localhost`, or `127.0.0.1`. It is idempotent. The admin account is created only when `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set.

Mobile and reduced-motion users receive a lightweight original tooth illustration in place of the animated hero scene. The source artwork was generated for this project and is saved as `apps/web/public/assets/molar-render.webp`.

The home hero uses the client-supplied generated Smilix banner as decorative artwork. Staff can change desktop/mobile banner asset paths and homepage SEO in the approved site settings; only local image paths are accepted. This project does not include a persistent upload/media library, and generated clinic art must not be presented as a documentary facility photo.

## Checks

`npm run typecheck`, `npm test`, `npm run build`. With the local API and MongoDB running, `node scripts/integration.mjs` checks booking, concurrent conflict handling, authentication, status changes, persistence, and contact submission.

See [COMPLETE_PROJECT_AUDIT.md](COMPLETE_PROJECT_AUDIT.md), [MASTER_FEATURE_CHECKLIST.md](MASTER_FEATURE_CHECKLIST.md), [UI_UX_3D_AUDIT.md](UI_UX_3D_AUDIT.md), [MCP_INTEGRATION_REPORT.md](MCP_INTEGRATION_REPORT.md), [PRODUCTION_READINESS_REPORT.md](PRODUCTION_READINESS_REPORT.md), [DEVELOPMENT_BACKLOG.md](DEVELOPMENT_BACKLOG.md), and [TESTING_REPORT.md](TESTING_REPORT.md) for audit evidence, open work and release gates.
