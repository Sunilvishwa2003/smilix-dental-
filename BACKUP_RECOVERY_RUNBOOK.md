# Backup and recovery runbook

Status: **local fixture logical restoration demonstrated; Atlas production backup/restore NOT tested or configured.** OPS-10 remains BLOCKED. No real database or external infrastructure was changed.

## Executed local proof

`node scripts/backup-restore-drill.mjs` creates separate smilix_restore_source_<timestamp> and smilix_restore_target_<timestamp> on 127.0.0.1. It writes a gzip-compressed synthetic-only logical JSON archive in ignored node_modules/.cache, reads it back, restores into an empty target and verifies documents, ObjectId relationships, Date/consent/history types, draft publication state and the active-slot unique partial index. A duplicate active restored slot must fail; source records must remain unchanged. Both databases and archive are removed even after checks. Evidence: artifacts/backup-restore-drill.json.

This is a narrowly scoped fixture format with explicit ObjectId/Date tags. It is NOT general BSON coverage, a production backup tool, PITR, an encrypted off-site backup, Atlas policy or proof of an operational recovery-time objective. Do not use it to back up real patients. mongodump/mongorestore were not found in PATH or the inspected MongoDB installation; native-tool restoration remains unverified.

## Owner-approved policy worksheet (all pending)

Record owner and approver, staging/production cluster and database names, recovery-point objective, recovery-time objective, backup frequency, retention, immutable/off-site storage, encryption/key custody, backup access role, alert destination, drill cadence, restoration approver and rollback trigger. Do not invent approval or retention periods. Keep credentials and patient-level evidence in protected operator storage, not repository artifacts.

## Native-tool staging drill once tools are available

1. Verify compatible, trusted MongoDB Database Tools versions. Choose a new isolated source populated only with synthetic fixtures and a different empty target; verify resolved names and connection host before invoking a restore. Refuse admin/local, development, patient or production targets.
2. Quiesce writes to the fixture source. Save document counts, index definitions (including the unique active date/time partial filter), schema/app revision and approval/consent states. Keep hashes/aggregate evidence only in reports.
3. Capture a compressed archive. The following PowerShell template is for anonymous localhost synthetic data ONLY; replace placeholders and check paths/names first. Never put production credentials in a URI/argument/history.

```powershell
$source = 'smilix_restore_source_<unique-timestamp>'
$target = 'smilix_restore_target_<different-unique-timestamp>'
$archive = '<protected-absolute-directory>/synthetic.archive.gz'
# After verifying both names and an empty target:
mongodump --uri="mongodb://127.0.0.1:27017/$source" --archive="$archive" --gzip
mongorestore --uri="mongodb://127.0.0.1:27017" --archive="$archive" --gzip --nsInclude="$source.*" --nsFrom="$source.*" --nsTo="$target.*"
```

4. Check exit codes and archive checksum before and after transfer. Verify counts/relationships, date/time types, consent, history, private media metadata and publication flags; compare indexes and prove duplicate active slot rejection on a separate disposable fixture. Check no change to the source. Capture tool versions, elapsed backup/restore/validation times and redacted PASS/FAIL evidence.
5. Run API health and smoke checks on a sanitized synthetic restored copy with notifications disabled. Never create bookings or send mail against restored patient data as a test. Preserve existing acknowledgement states; the independent notification worker DOES poll eligible queued/retry records. STOP that worker and remove live SMTP access during a restore until reconciliation. API startup alone does not process mail.
6. Remove only verified disposable targets/archives. Repeat a failed drill safely; do not perform destructive --drop or overwrite operations on an unreviewed target.

## Production Atlas recovery procedure (owner action, not executed)

1. Approve policy and least-privilege backup/restore roles; enable the chosen Atlas snapshot/PITR capability for the actual plan. Alert on missed/failed backups and periodically verify recoverability. Keep backup secrets out of frontend and CI output.
2. For a recovery exercise, restore an approved snapshot/time to a NEW isolated cluster/database in a restricted network. Never overwrite the live source. Keep notifications disabled, public access closed and patient data available only to authorized reviewers.
3. Verify snapshot/time and target identities, aggregate counts/indexes, sample records privately, consent/history/publication states and app compatibility. Record elapsed recovery/validation time against the owner's RTO/RPO. Do not attach patient screenshots or raw dumps to submission evidence.
4. Restore/check media independently: MongoDB metadata alone cannot recreate deleted Cloudinary assets or local files. Agree provider backup/export retention and encryption; preserve provider IDs, resource types and approval gates. Check private previews anonymously and authenticated access on synthetic/sanitized assets. Do not bulk-delete provider resources during a restore drill.
5. Validate HTTPS/auth/CORS, approved schedules and health on sanitized staging. Reconcile notification states with provider records before any deliberate resend: provider-accepted is not delivered; sending/unverified may be ambiguous. Never solve an email issue by rebooking a patient.
6. Only with explicit incident authorization, quiesce writes, take a fresh safety backup, approve target cutover and update secrets/connection targets via the host secret manager. Monitor availability, retain rollback target and document the decision. No cutover is authorized here.

Acceptance evidence still required: approved policy, actual Atlas configuration/permissions, successful isolated native/snapshot restore, data/media validation, measured RPO/RTO, alerts and authorized owner sign-off. A local fixture pass does not close this gate.
