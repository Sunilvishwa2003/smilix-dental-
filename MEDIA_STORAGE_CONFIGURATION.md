# Media storage configuration

## Providers

`MEDIA_STORAGE_PROVIDER=local` uses `MEDIA_DIR` (default `apps/api/data/media` when started from the API workspace). Keep this for development. Existing media records without a `provider` field are treated as local and retain their current `fileName` references.

Production defaults to Cloudinary. Set `MEDIA_STORAGE_PROVIDER=cloudinary`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` on the API service. `CLOUDINARY_FOLDER` defaults to `smilix-media`; use a dedicated folder name for isolated tests and keep the production folder unchanged. The API exits during startup if Cloudinary is selected but credentials are incomplete. Never place Cloudinary secrets in `apps/web`, `NEXT_PUBLIC_*`, browser code, or source control.

The server accepts JPEG, PNG, WebP and GLB only (8 MB maximum), checks file signatures, and sends image files as Cloudinary `image` resources and GLB files as `raw` resources. Cloudinary uploads use authenticated delivery. MongoDB stores provider, provider ID, resource type and format alongside the asset metadata. New uploads remain unapproved. The API only reads approved records for public delivery, requests Cloudinary `q_auto`/`f_auto` transforms for images, and proxies bytes through the API with `no-store` headers so an unpublish takes effect on the next request. Admin preview uses a signed private download URL that expires after two minutes and is also proxied without cache.

The media library reports upload progress, keeps failed uploads retryable, and supports approval, unapproval and deletion. If metadata persistence fails after Cloudinary accepts an upload, the API attempts to destroy that new Cloudinary object. Existing deletion checks all treatment, doctor, gallery and hero references before deleting either provider object or metadata. Do not upload patient records or confidential medical images to Cloudinary.

## Migration and recovery

Local records are not copied or rewritten when the provider is changed. To migrate a file, upload it through the media library using the Cloudinary-configured API, update approved content references to the new media ID, then remove the old record after its references are detached. Back up MongoDB and local media before migration.

The current development database contains zero local-provider media-library records, so there are no uploaded local media records to migrate before production based on this check. The fifteen GLB models and fifteen WebP fallbacks under `apps/web/public` are bundled website assets; they deploy with the frontend and do not use the API disk-media store.

Cloudinary credentials and a configured account are required to exercise the live-provider upload, private preview, optimization and deletion paths. The initial media workflow check found no credentials in process environment or `apps/api/.env`; on a later retry, configured credentials passed the authenticated Cloudinary ping (`status: ok`). Populated values previously found in `.env.example` were scrubbed without use. The local provider remains available for development and regression tests. The ping confirms connectivity/authentication only; it does not verify media operations.

The isolated compatibility check `node scripts/media-provider-compat-check.mjs` seeds disposable local WebP and GLB media records in a unique localhost Mongo database, verifies draft privacy/preview, metadata, approval delivery and reference-protected deletion, then starts the API with Cloudinary selected and verifies those same local records remain retrievable. It uses deliberately nonfunctional Cloudinary placeholders and makes no Cloudinary requests. It drops its isolated database and removes its media fixtures on completion. This check passed on 12 December 2026. A legacy sparse compound provider index was found to block multiple local records; API startup now replaces that exact index with a partial unique provider-ID index before listening.

The live retry is implemented in `scripts/cloudinary-live-check.mjs`. It uses a unique localhost database and `CLOUDINARY_FOLDER=smilix-media-test`, and it removes provider fixtures before dropping the database. The latest run (13 December) returned the safe “Cloudinary upload endpoint unavailable” result on the first WebP before a provider object was accepted; the script reported isolated database cleanup completed. The dry-run reconciliation and remote preview/delivery/deletion checks were not reached. A prior read-only SDK ping failed with OS `EACCES`. Keep ADM-18 PARTIAL until a reachable isolated environment completes the remote flow.

## Orphan reconciliation

Use `node scripts/reconcile_media.mjs` after configuring the API environment. It compares Cloudinary assets under `CLOUDINARY_FOLDER` (default `smilix-media`) with MongoDB provider IDs and reports orphan IDs only. The default is dry-run. To remove exactly the reported orphan IDs after review, pass `--delete-orphans`; the script does not delete assets outside the configured folder. Review the output before deletion and keep Cloudinary backups enabled. The dry-run was invoked on 12 December 2026 but stopped at the credential guard before database/provider access; the remote orphan count is unknown.
