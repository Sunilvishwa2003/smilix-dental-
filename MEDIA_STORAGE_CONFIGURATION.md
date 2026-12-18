# Media storage configuration

## Providers

`MEDIA_STORAGE_PROVIDER=local` uses `MEDIA_DIR` (default `apps/api/data/media` when started from the API workspace). Keep this for development. Existing media records without a `provider` field are treated as local and retain their current `fileName` references.

Production requires Cloudinary and rejects an explicit local provider. Set `MEDIA_STORAGE_PROVIDER=cloudinary`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` on the API service. `CLOUDINARY_FOLDER` defaults to `smilix-media`; use a dedicated folder name for isolated tests and keep the production folder unchanged. The API exits during startup if Cloudinary is selected but credentials are incomplete. Never place Cloudinary secrets in `apps/web`, `NEXT_PUBLIC_*`, browser code, or source control.

The server accepts JPEG, PNG, WebP and GLB only (8 MB maximum), checks file signatures, and sends image files as Cloudinary `image` resources and GLB files as `raw` resources. Cloudinary uploads use authenticated delivery. MongoDB stores provider, provider ID, resource type and format alongside the asset metadata. New uploads remain unapproved. The API only reads approved records for public delivery, requests Cloudinary `q_auto`/`f_auto` transforms for images, and proxies bytes through the API with `no-store` headers so an unpublish takes effect on the next request. Admin preview uses a signed private download URL that expires after two minutes and is also proxied without cache.

The media library reports upload progress, keeps failed uploads retryable, and supports approval, unapproval and deletion. If metadata persistence fails after Cloudinary accepts an upload, the API attempts to destroy that new Cloudinary object. Existing deletion checks all treatment, doctor, gallery and hero references before deleting either provider object or metadata. Do not upload patient records or confidential medical images to Cloudinary.

## Migration and recovery

Local records are not copied or rewritten when the provider is changed. To migrate a file, upload it through the media library using the Cloudinary-configured API, update approved content references to the new media ID, then remove the old record after its references are detached. Back up MongoDB and local media before migration.

The fifteen GLBs and fifteen WebP fallbacks under apps/web/public are bundled educational assets, not the API upload store. An earlier development inventory found zero local media records; that historical result is not a fresh inventory of the current database. No development or production media was migrated in this pass.

Latest recorded isolated local compatibility and live Cloudinary WebP/GLB tests passed on 17 December, including authenticated preview, anonymous draft denial, optimized approval delivery, image replacement, reference-protected deletion, reconciliation dry run and remote/database cleanup. The raw GLB delivery fix is retained. Earlier missing-credential/network EACCES failures are superseded by that successful authorized retry; ADM-18 is VERIFIED. This readiness pass reuses that evidence because provider delivery code is unchanged. It does not imply approval of real media, production operations or exposed credentials; owner rotation remains mandatory.

## Orphan reconciliation

Use `node scripts/reconcile_media.mjs` after configuring the API environment. It compares Cloudinary assets under `CLOUDINARY_FOLDER` (default `smilix-media`) with MongoDB provider IDs and reports orphan IDs only. The default is dry-run. To remove exactly the reported orphan IDs after review, pass `--delete-orphans`; the script does not delete assets outside the configured folder. Review the output before deletion and keep Cloudinary backups enabled. An isolated test-folder reconciliation dry run passed in the latest live suite. Production-folder orphan counts and any deletion remain unverified owner operations; no provider deletion was performed in this readiness pass.
