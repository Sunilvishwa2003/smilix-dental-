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
| GitHub | Tools exposed through Codex Apps; account/repository authentication not checked for this task | None | No repository target was selected and no GitHub changes were made. Workspace also has no `.git` directory, so local history could not be reviewed. |

## Assessment

MCPs supported current API documentation, local browser verification and prior design research. Blender MCP remained disconnected, so assets were built with local Blender 5.0.1. Stitch had no accessible project; Graphify had no authorized repository; MotionSites Studio was inactive. Meshy balance was checked without generating/downloading assets; licensing remains unresolved and no credits were consumed.

## Implementation tools executed — 12 December 2026

| MCP | Tools actually executed this sprint | Contribution / evidence |
|---|---|---|
| Context7 | Resolved and queried Cloudinary Node SDK docs (upload streams, image/raw resources, private downloads, optimized delivery and search/delete); Helmet docs (Express middleware, headers and dev HSTS); Next.js 16 docs (`headers()`); Mongoose 9 migration notes; Nodemailer 10 SMTP/security/type guidance | Informed Cloudinary upload/delivery, API/frontend security headers and dependency security upgrades. No Cloudinary account APIs were called; credentials were unavailable. |
| Playwright | Authenticated local admin; uploaded/removed a private WebP draft; created/removed an inactive CMS treatment; verified logout and protected API denial; checked homepage overflow at seven CSS viewport sizes; sampled local navigation/API time and response headers | Confirmed local app behavior. Media provider was local, not Cloudinary. Viewports were simulated and Lighthouse was not run. End-of-check console state: 0 errors and 0 warnings (2 informational messages). |
| MotionSites, Stitch, Figma, Blender, Meshy, Graphify, MongoDB MCP | Not called again during this implementation pass | Previous connectivity/authentication findings above remain the latest results; no new service state is inferred. |

Context7 was consulted before code using new library APIs. Dependency installation required an elevated package-registry operation because the sandbox could not reach the registry; dependencies are recorded in `package-lock.json`. No Meshy credits were consumed, patient data was not used, and no external application was changed.

## Cloudinary verification check — 12 December 2026

Playwright previously loaded the bundled local `/models/dental-implant.glb` (HTTP 200), rendered one R3F canvas and loaded its WebP fallback (natural width 1117). The current isolated compatibility check passed the WebP/GLB local-provider path, including admin preview, draft privacy, Mongo metadata, approval delivery, mixed-provider retrieval, reference protection and cleanup. The test used `CLOUDINARY_FOLDER=smilix-media-test` but nonfunctional placeholder credentials and made no external calls. No credentials were present in process variables or `apps/api/.env`; populated `.env.example` fields were scrubbed without use. The dry-run reconciler stopped at its credential guard before connecting; remote orphan count is unknown. No external account or patient data was accessed.
