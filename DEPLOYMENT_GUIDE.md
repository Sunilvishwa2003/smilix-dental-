# Deployment guide

This build is not ready for public patient traffic. Complete the unchecked items in `DEVELOPMENT_CHECKLIST.md` first.

1. Create separate MongoDB Atlas databases and users for staging and production. Enable backups and test restore.
2. Deploy `apps/api` to Render or Railway; build with `npm run build -w apps/api`, start with `npm run start -w apps/api`. Set `MONGODB_URI`, a random 32+ character `JWT_SECRET`, `WEB_ORIGIN`, `PORT`, and `NODE_ENV=production` in the host's secret manager. Add `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` and `SMTP_FROM` if acknowledgement email is required.
3. Deploy `apps/web` to Vercel with root `apps/web`. Set `NEXT_PUBLIC_API_URL` to the HTTPS API origin. After client approval, set the verified `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_SITE_APPROVED=true` to enable indexing and the sitemap.
4. Restrict CORS to the exact web origin, enable HTTPS on both services, and verify secure cookies, `/api/health`, booking, admin access, and rollback.
5. Provide approved clinic copy, photographs, operating hours and medical review. Keep clinician profiles marked unapproved until verified, and replace the privacy draft with the clinic's approved notice.
6. Configure `TRUST_PROXY_HOPS` to match the hosting proxy chain (normally `1` behind a single Render/Railway edge proxy). Do not set it to `true`; correct client IPs are needed for per-client rate limits.
6. Run the test suite and browser matrix against staging. Measure Lighthouse and resolve findings before production.

Never place secrets in committed `.env` files or documentation.
