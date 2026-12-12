# Deployment configuration prepared

No public deployment has been performed.

## Web frontend

Create a Vercel project for the `apps/web` Next.js app using the monorepo root `package-lock.json`. Set `NEXT_PUBLIC_API_URL` to the deployed API origin and `NEXT_PUBLIC_SITE_URL` to the approved public web origin. `NEXT_PUBLIC_SITE_APPROVED` must remain false until the client approves public content. Configure the API's `WEB_ORIGIN` to exactly match the frontend origin. Keep Node API and browser-only values out of `NEXT_PUBLIC_*` variables.

## API service

`render.yaml` describes the Node API service, `/api/health` readiness endpoint, build/start commands, Cloudinary production provider, and required dashboard-supplied environment variables. Do not create the Render service until the deployment owner chooses an appropriate plan and provides account access. The blueprint contains no secret values.

## MongoDB Atlas, mail, HTTPS and recovery

Provide `MONGODB_URI`, restrict Atlas network access to the chosen backend egress, use a database user with only required database privileges, and enable Atlas backup/PITR according to the client's retention policy. Test a restore into a separate database before production. Use the hosting platform's HTTPS and set `TRUST_PROXY_HOPS` to the actual trusted proxy count. Provide SMTP credentials via the API host's secret manager and send only appointment reference/status messages; do not include treatment details or other patient data in email. `GET /api/health` checks MongoDB readiness.

Atlas project access, backup retention policy, Cloudinary credentials, SMTP credentials, production domains and client/publication approval are not present in this workspace, so live provider setup, backup restore tests, email delivery and production launch remain external steps.
