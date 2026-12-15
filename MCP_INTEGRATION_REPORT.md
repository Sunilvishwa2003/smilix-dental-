# MCP integration report

**Audit date:** 11 December 2026. This report distinguishes tools discovered from tools successfully executed. No MCP use is inferred from a server merely being listed.

## Configured namespaces discovered

Available tool namespaces in this session: `mcp__blender`, `mcp__codex_apps`, `mcp__context7`, `mcp__figma`, `mcp__graphify`, `mcp__meshy`, `mcp__motionsites`, `mcp__node_repl`, `mcp__playwright`, and `mcp__stitch`. This indicates tool availability in the session; it does not establish account-wide authentication or successful access to every project.

| MCP | Authentication/connectivity observed | Tools executed / contribution | Outcome / limitation |
|---|---|---|---|
| Context7 | Connected and returned documentation | Resolved/queried R3F GLTF loading, Blender 5 material alpha settings, Next.js pathname transitions and Express 5 raw body upload middleware | Informed the GLB loader/fallback, aligner transparency, route motion and bounded binary-upload implementation. No additional dependencies were added. |
| Playwright | Connected; local browser automation succeeded | Tested all eight treatment routes and fifteen mapped GLBs, reduced-motion fallbacks, Brackets hotspot, 390/768/1440px overflow, hero screenshots, home-card hover, authenticated CMS media upload/approval/public response/removal, and the existing appointment/admin checks | All mapped models loaded in canvases; reduced motion rendered WebP without canvas. CMS media test used and removed a disposable file/account. Lighthouse and real-device testing remain unavailable. |
| MotionSites | Connected to design library; Studio inactive | Read all 9 library parts, showed nine relevant reference cards and checked account | Account returned `plan: null`, `active: false`; no Studio project edits or generated assets. References included dental, 3D and booking directions. |
| Stitch | `list_projects` executed | Queried owned projects | Returned `{}`. No screen could be generated without an accessible project. |
| Figma | Connected to existing file | Created task session, listed pages and read `Home / Desktop` metadata | Reviewed existing home composition and foundations. No Figma changes made in this batch. |
| Codex Apps bundle | Namespace exposed; individual app authentication was not inferred from tool availability | Figma tools were used as recorded above. GitHub, Sites, ChatGPT Space, Document Control, Gmail, Automations, Pets, Plugin Management, Safety Settings and Hotline tool groups were present in the tool inventory; no project actions were executed through those groups | GitHub repository access was not used; no repository was selected. Sites was not used, and no site was created or deployed. The unrelated account and messaging tools were not invoked. |
| Graphify | Connected, but workspace not authorized | `list_repositories` executed | Returned `no_authorized_repositories`; no graph was available. |
| Node REPL | Connected | Read optimized hero asset file metadata | Confirmed the workspace WebP exists at 77,238 bytes. |
| Blender MCP | Tool available but addon is not connected; fresh status and scene calls failed | Called `get_addon_status` and `get_scene_info`; status reported `Not connected to Blender`, expected protocol 19 and no capabilities | The live scene could not be inspected or changed through MCP. Local Blender 5.0.1 CLI completed the modeling/export work independently. Bridge setup/restart remains a separate external task. |
| Blender local | Blender 5.0.1 executable found and run locally | Ran `scripts/build_dental_assets.py` after extending the geometry/material builders | Editable `smilix-dental-models.blend`; fifteen optimized GLBs (3.16 MB total, 570 KB largest) and fifteen WebP fallbacks (333 KB total, 42 KB largest). All eight treatment routes loaded their mapped assets via Playwright. Local source script remains editable. |
| Meshy | Authenticated Free account; no generation or downloads performed | `get_balance` executed | 100 credits and 10 of 10 free-period downloads available; Free downloads are limited to untextured Meshy 6 Lite. Meshy lists 5 credits for Meshy 6 Lite geometry; its Free outputs are CC BY 4.0 and can be used commercially with attribution according to the [Free plan terms](https://help.meshy.ai/en/articles/15696428-what-is-included-on-the-free-plan) and [Terms of Use](https://www.meshy.ai/terms-of-use). Its [marketplace/selling guidance](https://help.meshy.ai/en/articles/16102951-can-you-publish-or-sell-meshy-models-on-marketplaces) uses conflicting non-commercial language, so the license is not treated as cleared for this client project. No credits or downloads were used. |
| MongoDB | No MongoDB MCP tool was exposed | None | Local app connection and integration tests used instead; no read-only MCP inspection. |
| GitHub | Tools exposed through Codex Apps; account/repository authentication not checked for this task | None | No repository target was selected and no GitHub changes were made. Local Git was inspected read-only: one local commit exists and no remote is configured. A values-redacted commit scan found populated Cloudinary key/secret and Mongo URI settings in the first commit; values were not emitted. History mutation was not attempted because `.git` is read-only. |

## Assessment

MCPs supported current API documentation, local browser verification and prior design research. Blender MCP remained disconnected, so assets were built with local Blender 5.0.1. Stitch had no accessible project; Graphify had no authorized repository; MotionSites Studio was inactive. Meshy balance was checked without generating/downloading assets; licensing remains unresolved and no credits were consumed.

## Implementation tools executed — 12 December 2026

| MCP | Tools actually executed this sprint | Contribution / evidence |
|---|---|---|
| Context7 | Resolved and queried Cloudinary Node SDK docs (upload streams, image/raw resources, private downloads, optimized delivery, search/delete and authenticated ping); Helmet docs (Express middleware, headers and dev HSTS); Next.js 16 docs (`headers()`); Mongoose 9 migration notes; Nodemailer 10 SMTP/security/type guidance | Informed Cloudinary upload/delivery, API/frontend security headers and dependency security upgrades. A later direct SDK ping is recorded below; no media mutation was requested. |
| Playwright | Authenticated local admin; uploaded/removed a private WebP draft; created/removed an inactive CMS treatment; verified logout and protected API denial; checked homepage overflow at seven CSS viewport sizes; sampled local navigation/API time and response headers | Confirmed local app behavior. Media provider was local, not Cloudinary. Viewports were simulated and Lighthouse was not run. End-of-check console state: 0 errors and 0 warnings (2 informational messages). |
| MotionSites, Stitch, Figma, Blender, Meshy, Graphify, MongoDB MCP | Not called again during this implementation pass | Previous connectivity/authentication findings above remain the latest results; no new service state is inferred. |

Context7 was consulted before code using new library APIs. Dependency installation required an elevated package-registry operation because the sandbox could not reach the registry; dependencies are recorded in `package-lock.json`. No Meshy credits were consumed, patient data was not used, and no external application was changed.

## Cloudinary verification check — 12 December 2026

Playwright previously loaded the bundled local `/models/dental-implant.glb` (HTTP 200), rendered one R3F canvas and loaded its WebP fallback (natural width 1117). The isolated compatibility check passed the WebP/GLB local-provider path, including admin preview, draft privacy, Mongo metadata, approval delivery, mixed-provider retrieval, reference protection and cleanup. The test used `CLOUDINARY_FOLDER=smilix-media-test` with nonfunctional placeholder credentials and made no external calls. On a later retry, the configured Mongo target answered a read-only ping and the Cloudinary SDK authenticated ping returned `status: ok`; no media mutation was performed. The live orphan count and media-provider upload/delivery/cleanup workflows remain unverified. Populated `.env.example` fields were scrubbed without use; rotate those values if genuine. No patient data was accessed.

## Browser and provider retry - 12 December 2026

| MCP / tool | Executed result | Contribution / limitation |
|---|---|---|
| Playwright MCP | `browser_navigate` and `browser_run_code_unsafe` against the local Next.js development server; 112 route/viewport checks at seven widths and reduced-motion emulation | All checked public routes returned HTTP 200 with no horizontal overflow. Viewports are simulated; clinician detail/admin were not included in this matrix. |
| Cloudinary SDK (configured locally) | Read-only authenticated ping attempted; OS returned `EACCES`. Isolated upload test attempted the first WebP; after error normalization, API returned safe HTTP 502. | External provider access is blocked by network policy in this execution environment. No remote object was accepted and no remote reconciliation result is claimed. |
| Lighthouse | `npm ls lighthouse --depth=0` showed no installed runner | No install/network action; Lighthouse score unavailable. |

## Accessibility and motion sprint — 12 December 2026

| MCP | Tools actually executed | Contribution / evidence |
|---|---|---|
| Playwright | Local browser navigation and scripted interaction with public booking, authenticated admin appointments, CMS empty sections, gallery modal, homepage, gallery and implant treatment. Emulated keyboard-only interaction, `390x844` viewport with touch/coarse pointer, and `prefers-reduced-motion`. Captured console messages after the layout metadata fix. | Verified keyboard booking, visible focus, field error association, admin search/pagination/details focus return, selected loading/empty/error/retry states, modal keyboard/touch behavior, and normal/reduced motion. No physical-device or screen-reader claim. |
| Context7 | Resolved `/vercel/next.js` and queried the Next.js App Router smooth-scroll behavior warning and correct document attribute | Applied `data-scroll-behavior="smooth"` to the root `<html>` element; subsequent Playwright console check reported zero warnings/errors. |
| Axe/Lighthouse | Availability checked via local package inventory (`npm ls @axe-core/playwright axe-core lighthouse --depth=0`) | Neither Axe nor Lighthouse runner is installed. No score or automated accessibility scan is claimed. |

No MotionSites, Figma, Stitch, Blender, Meshy, Graphify or MongoDB MCP action was required for this sprint. ADM-18 was not re-executed; the most recent live Cloudinary attempt remains blocked by OS network `EACCES`, as described above.

## Remaining 3D interactions and admin responsiveness — 13 December 2026

| MCP | Tools actually executed | Contribution / evidence |
|---|---|---|
| Playwright | `browser_navigate`, `browser_snapshot`, `browser_evaluate`, `browser_emulate_media`, `browser_network_requests`, and `browser_run_code_unsafe` against the local isolated fixture app | Confirmed eight treatment pages rendered canvases, mapped GLB requests returned HTTP 200, hotspots/pause/resume/zoom/reset worked, and desktop drag changed the paused root-canal rendering. Reduced-motion at 390px had no canvas; static fallback hotspot/zoom/reset and booking links passed. Authenticated admin search/pagination/details and seven simulated widths were checked; the initial 320px overflow was reproduced and rechecked after the CSS fix. |
| Local Mongo fixture helper | `scripts/admin-appointments-fixtures.mjs` | Created a unique local synthetic DB, admin, treatment and 48 appointments on isolated web/API ports. Helper timeout cleanup confirmed the DB, media and Next dev output were removed. SMTP/Cloudinary were disabled. |
| Axe/Lighthouse | Local package inventory rechecked | `@axe-core/playwright`, `axe-core`, and `lighthouse` are not installed; no automated Axe scan or Lighthouse score is claimed. |

The legacy `scripts/integration.mjs` was inspected and not executed because it requires `smilix_development` and creates appointment fixtures in that DB. No external-service MCP action was performed. Separately, the local CLI live test `node scripts/cloudinary-live-check.mjs` was executed against its dedicated localhost DB and `smilix-media-test` folder. The API returned the safe provider-unavailable block on the first WebP upload; no remote object was accepted. Test DB cleanup completed. Since upload did not pass, preview/approval/delivery/deletion and orphan dry-run were not executed. SMTP environment-key presence was checked without printing values; no SMTP variables were configured. No Cloudinary secret values were captured in this report.

Context7 resolved and queried Mongoose 9 connection lifecycle docs before adding the standalone administrator bootstrap. Its disposable local DB test passed creation, password-hash verification, existing-admin refusal and cleanup. No hosted connection was attempted.

## Secret-history check — 13 December 2026

Read-only local commit scan of `8da4a7c` detected populated `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, and `MONGODB_URI` fields in committed configuration. No credential values were printed or copied into reports. The current `.env.example` has safe placeholders, and no Git remote is configured. `.git` is explicitly read-only in this workspace, so no history rewrite was attempted. Treat affected credentials as exposed; owner rotation/revocation and approved history purge are mandatory before any sharing or deployment. This is a release blocker.
