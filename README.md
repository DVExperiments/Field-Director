# Field Director v12 — Visual gear catalogue

Deploy the contents of this folder at the root of your GitHub Pages repository. Keep the same URL to preserve browser-saved projects. Export your projects before upgrading. This is a static, local-first application; no account or backend is needed.

## Getting started
- On a fresh browser, create a blank project or import a Field Director plan. No workout template is created.
- The current project selector on Home, Storyboard, Shot List and Shoot Mode switches between independent saved productions. The Projects button opens the project manager, including create, finish, reopen, duplicate, delete and backups.
- Home includes a prominent Shot List shortcut, duration comparison, capture totals, brief, scene overview, assigned gear and quick tools.
- Set the **target final video duration** in Client Brief (seconds). A new project has no target until entered. Older projects retain their existing duration value; review it against the actual brief. The dashboard and storyboard compare the sum of planned edit durations against this target. The recording total is separate and excludes setup and retakes. Overlapping or alternative clips mean the edit total is an estimate, not a guarantee of coverage.

## Visual gear catalogue (v12)
- Gear → **Browse & add gear** opens a searchable product grid. Filter by equipment category, search by brand/model/specification, and tap Add to my gear. Review the prefilled profile and colour before saving. Already-added products are marked In my gear. Add manually remains available for older, custom or missing equipment.
- This build has **10 starter product records** from public Photogear NZ listings (9 with retailer thumbnail URLs). The Nikon D5600 kit is a historical pre-loved listing without a verified thumbnail. This is not a complete, live or stock-verified catalogue. DSLR, mirrorless, cinema and action camera categories are kept separate; categories may be empty until populated. Search full Photogear website opens the retailer search when no local item matches.
- Product photos are remote retailer thumbnails; first attempts request a larger CDN thumbnail, then fall back to the original source thumbnail. Missing photos are labelled, not replaced with a misleading generic product photo. Live image loading and offline image availability were not tested. Obtain Photogear's permission for public reuse of its images/catalogue before distributing a larger public catalogue.
- To expand the catalogue, request an authorized Photogear product export with product titles, URLs, image URLs, and categories. Convert to the JSON schema below, then import using Gear → Browse & add gear → Import an expanded catalogue. Imported catalogue rows are stored locally and deduplicated by URL or name. This does not mark items as owned. The catalogued recording rates are only a starting point and must be reviewed; camera records without rates require manual entry before saving. Existing projects and inventory storage keys are unchanged.

Example catalogue record (array of objects or `{"products":[...]}`):
```json
[{"name":"Example camera","category":"Mirrorless cameras","kind":"camera","url":"","image":"","spec":"Enter verified recording modes","rates":[24,25,30]}]
```
Allowed `kind`: camera, lens, audio, lighting, support, other. Allowed categories: DSLR cameras, Mirrorless cameras, Cinema cameras, Action cameras, Lenses, Audio, Lighting, Stabilisation, Power, Storage, Filters, Bags & cases, Rigs & accessories, Other. `url` must be a Photogear HTTPS product link (or blank); `image` must be HTTPS (or blank). The app validates the imported fields. For camera rates, use only 24,25,30,50,60,100,120,240, subject to the actual supported mode. Product source links and image URLs remain attached to inventory entries. The starter catalogue lives in gear-catalog.js. To distribute a larger common catalogue rather than requiring each tester to import it, incorporate an authorized export in that seed data before publishing.

## Gear
- Open the Gear tab to add reusable cameras, lenses, audio equipment, lighting, support gear and other items. Camera rates and lens specs are user supplied; verify physical compatibility and recording modes.
- Existing projects seed the reusable camera inventory on first upgrade. Fresh browsers begin with no owned equipment. The unassigned camera placeholder remains available.
- New projects inherit gear inventory. Existing projects retain independent equipment snapshots. Use **Use in project** to add/refresh equipment from the inventory; adding/editing an inventory entry also copies it to the currently open project. Other existing projects are not automatically changed. Removing gear from inventory does not delete prior project assignments.
- Assign cameras, lenses and extra gear in the shot inspector. If a refreshed camera profile no longer supports a shot's frame rate, the shot is changed to its first supported rate and exposure settings cleared; check those shots before filming.
- Choose colour grouping by Camera, Lens, Custom shot colour or None on Storyboard or Shot List. Gear colours are editable in the inventory or per project. The storyboard, sequence strip, list and capture queue reflect this choice, with names as well as colour cues.
- New blank projects inherit the inventory's camera and lens records, but not previous shots or capture progress.

## Handoff and saving
Use Share plan to download a `.fdplan.json` file or use the native share sheet when supported. The recipient imports from Home, Projects or the first-run screen. Imported plans include project-specific gear, colour choices, duration target and shot assignments; they do not automatically add equipment to the recipient's personal gear inventory. The CSV storyboard and text shot list include gear details. Exported copies are independent; no live sync. Browser storage is local, and clearing site data deletes it. Project/library backups include project gear snapshots; reusable inventory itself is stored separately on the device.

## Field tools
- Storyboard, compact Shot List and Shoot Mode share the same shot records.
- Shot Library: real Pexels photo references, source links and optional offline caching. Photos require a successful connection before offline use.
- Light Lab: local phone camera preview and histogram; exposure calculations use user-provided or estimated EV/reference exposure, not calibrated light readings. Verify all settings on your actual camera.
- Interviews, natural lighting guidance, production notes and backups remain available.

## Release checks
JavaScript syntax, ZIP integrity and mobile Chromium functional checks with inline assets and simulated browser storage: project creation, migration-compatible old project structure, multiple shot creation, checklist sync, project switching, duration calculation, gear creation and inheritance, camera/lens colour grouping, shot assignment, export/import into separate browser contexts and restoration from saved state. Live GitHub Pages, real browser storage behaviour, remote photos, phone camera permissions, native share and offline service worker still require physical-device validation.

## v13 — Expanded gear index
Deploy all files, including the new `catalog-data.js` and updated service worker. Existing project and inventory storage keys are unchanged. Gear > Browse & add gear supports name search, category, brand, exact mount filter, photos-only and wishlist filters. The 394-record index includes historical equipment. A camera with unknown recording rates requires manual confirmation. Choose Commons photo opens an optional online search for licensed photos; confirm the exact model before saving a reference. See CATALOGUE.md for provenance, coverage and limits. The bundled catalogue data is cached with the app shell; remote product photos are not guaranteed offline. Node syntax and catalogue logic checks passed; full browser testing was blocked/timed out, so test the deployed app before distributing.

## v14 — Photo discovery
Six additional sourced Commons photo references are bundled as URLs (not image bytes). Open Gear → Browse & add gear while online. Missing visible records automatically look for an exact Wikidata model or alias and its P18 image; the Commons file must supply a suitable Creative Commons licence and credit. Ambiguous or absent matches are left blank. Use Choose Commons photo to review other results. Auto matches should still be visually reviewed. Scan entire catalogue processes missing items sequentially while the tab stays open; pause or retry at any time. Export photo references downloads catalog-photos.js for the site maintainer to review and replace in the repository, so all users can benefit from discovered references. The exported JS is for deployment, not the JSON catalogue importer. Existing user photo choices take precedence. Commons thumbnails are cached on demand by the service worker where supported. Existing Photogear links are unchanged and have not been re-licensed; confirm permission before public redistribution. No image bytes could be downloaded in the build environment; live API and image loading require deployment testing.

## Creative Lab (v15)
Open **Lab** in the navigation, including before creating a production. Discover nine photography styles, choose from fourteen still-photo exercises, or load the six-exercise gym template (85 minutes). Select a camera and lens from My Gear, then save a session and track completion and reflections in Journal. Suggested exposure settings are not calculated for specific camera/lens models; adapt them to light, subject and aperture limits. Practice sessions are independent of the video storyboard and its delivery-duration metrics.

Editing includes nine darktable 5.6.x guided looks, official module links, saved checklists, notes, and a local before/after viewer for exported JPEG/PNG/WebP images. Recipes are not importable darktable presets. The style cards use illustrative graphics and link to external photo searches; actual sample photographs and calibrated RAW before/after examples are not bundled. See https://docs.darktable.org/usermanual/5.6/en/module-reference/processing-modules/ and https://docs.darktable.org/usermanual/5.6/en/overview/workflow/process/ for the underlying workflow.

Creative data uses its own localStorage key (`field-director-creative-v1`). Export or restore it from Journal; production backups remain separate. Comparison images are temporary and are not included in backups. The v15 service worker precaches the added files. Deploy all updated files together to the existing GitHub Pages root, preserving all other files. Browser data is tied to the existing site origin.

## v16 — Darktable Editing Lab expansion

Nine existing recipes now include module control guidance, trial increments, common mistakes, and same-source JPEG look simulations. New searchable Module guide and Fix a photo sections, saved recipe filter, and interactive before/after wipe for user exports. Samples are illustrative browser effects, not actual RAW edits. See EDITING-SOURCES.md. Existing Creative Lab storage keys and recipe indices remain unchanged. Upload the update files including the assets directory to the repository root.

## v17 — Curated Editing Lab
18 distinct looks, six look families, unique Pexels references, capture conditions and success criteria. No browser editing or comparison uploads. Compare using Darktable snapshots. Existing recipe indices, favorites and notes remain; old completion checklists are archived in the local data and reset because instructions changed. Online references require a connection on first view.


## v18 discover photo refresh
- Discover cards now use curated photographic references instead of illustration-style placeholders.
- Added direct links to the reference photo and broader example searches on Pexels.
- Kept the workflow focused on practice sessions and Darktable guidance rather than in-app image editing.

## v19 Discover expansion
21 styles, 26 practice exercises, searchable Discover cards and related Darktable recipes. Existing indices and storage retained. New photo references are remote Pexels images.

## v20 — Inspiration pages and Surprise Me
All 21 styles have individual guides with composition, light, equipment, creative directions, existing exercises and Darktable links. Additional remote reference images reuse documented Pexels sources where available; astro and wildlife retain their single existing reference plus search links. Surprise Me filters by shooting time, environment, tripod, consenting people and night availability; camera/lens selections transfer to the practice planner. No storage migration or recipe changes.

## v21 Photography techniques
New Creative Lab Techniques tab: 14 searchable lessons, interactive schematic diagrams and practice-plan links. No photo editing or upload. All diagrams work offline; illustrative, not calibrated simulations. Existing data identifiers unchanged.

## v22 — Photographic techniques
All 14 lessons have photo-led cards and two illustrative references per lesson; composition guide overlays and updated lighting diagrams. Photos reuse existing external Pexels references, not controlled exposure comparisons. No editing features added.

## v23 — Equipment-aware practice planner
Choose a camera and lens in Creative Lab / Practice, then set time, environment, light, goal and confirmed support/subject/night availability. Generate a plan or select exercises manually. Lens focal length and maximum aperture are parsed conservatively from inventory text; verify actual specifications and compatibility. Saved sessions retain tailored guidance, including in text and JSON exports. No changes to production projects or Darktable editing.

## v24 — Portfolio studio
Creative Lab now includes collection briefs, six reusable starters, a dated content plan with captions and filename sequencing, style exploration counts from completed practice exercises, and a creative reflection journal. Portfolio data lives in its own localStorage key; export/restore it separately. No photo processing, image storage or social media posting. Update the five changed files at the repository root. Photographic starters reuse existing Discover references.

## v24.1 Portfolio refinement
Creative direction now saves to a visible read-only summary and appears in collection forms. 24 searchable starter briefs cover all 21 styles, with suggested shot lists. Overview shows active collections and the next scheduled unpublished post. Collections and content plans support stage filtering and direct stage changes. Existing storage schema and identifiers are unchanged. Photo references reuse Discover imagery; network loading remains required initially.

## v24.2
Optional collection moodboards (up to 12 Pexels references, notes, source links). Portfolio planning is now accessed from Journal; existing data and backups remain compatible. No image uploads or editing.

## v25 — Darktable style workflow
Editing Lab now includes My styles and recipe-linked storage of original Darktable-exported .dtstyle files. XML structure is checked, not module compatibility. All actual editing and testing remain in Darktable. No bundled presets: Darktable runtime and representative RAW files were unavailable. Download original copies before clearing browser storage. Recipe text exports include capture conditions, reference and style creation guidance.

## v26 — Discover photo variety
All 21 Discover styles now have a cover and two dedicated supplementary references, with descriptive captions. Existing cover IDs, practice IDs, and saved data are unchanged. Pexels images require network access on first load; no photos are bundled.

## v27 — Mobile-first UI cleanup
- Added a final shared stylesheet (`mobile-ui.css`) to unify visible button borders, fills, typography, focus states, spacing, and touch target sizes across existing modules.
- Balanced mobile navigation, quick tools, Creative Lab menus and cards; compact phone widths use single-column content cards where necessary. Existing features and data identifiers are unchanged.
- Main actions use the established coral accent; secondary controls use neutral outlined surfaces. External reference links remain links.
- The service worker caches the new stylesheet under v27.
- Offline Chromium rendering with mocked local storage and blocked external resources checked 10 primary views at 320, 390, 768 and 1280 CSS pixels (no page-level horizontal overflow or JavaScript exceptions). Live deployed navigation, service worker updates, real saved data and network photos require verification on GitHub Pages.

## v28 — Navigation and Discover redesign
Desktop navigation uses fixed-height rows; Lab is the sole active item within Creative Lab. Discover uses compact editorial cards with one primary exploration action; exercise, recipe and source links remain on each style page.

## v29 — Planner shot controls
Move Up and Down share one row; Edit shot spans the bottom. Scene boundary controls are disabled. Existing data and sequencing rules are unchanged.


## v31 — Stability and data protection
- Tools and Projects include Data & backups: export all personal records, inspect a versioned JSON file, select groups to restore, confirm replacement and reload. Export a safety copy before restoring. Cached remote photos are not included; custom shot images are. Storage is local, not synced. Storage estimate is approximate.
- Handoff v2 retains project gear, lens assignments, additional gear, shot colours and colour mode. Older v1 handoffs are accepted. Invalid references may be normalised; exports without progress or custom images still intentionally omit those fields.
- Failed active-project and Creative Lab saves revert to the last saved state and display an in-app message. Separate offline and save indicators.
- Tested in offline Chromium with mocked storage: project creation, gear handoff round trip, backup record validation, simulated failed project save. Live service worker, actual browser quota and full restore/reload not tested. Backup validation is structural, not a complete security audit. Selective restoration replaces groups, not individual records; individual project import remains available. IndexedDB migration and complete save-path regression coverage are deferred.

## v32 — Navigation & design system
- Shared final navigation shell with consistent active states and accessible section controls; hash-based routes for main screens and Discover, Techniques, Editing and Journal detail views.
- Browser Back/Forward restores supported views and in-session scroll positions; existing search queries remain in memory. Private project contents are not serialized into routes. Invalid/missing shot or session IDs return to a safe view.
- Creative Lab, Gear and Tools can be opened without creating a production first. Project-dependent screens still redirect to Projects. Active production takes precedence over the Lab entry on Home.
- Shared design tokens and consistent navigation, tabs, typography and focus styles. Legacy feature-specific render wrappers and CSS remain; this is an incremental consolidation, not a complete renderer rewrite. Portfolio remains optional.
- Tested with offline Chromium and mocked storage: v31 smoke tests, browser history, route parsing, search retention and 44 viewport/view checks (320, 390, 768, 1280px). Live GitHub Pages reload and service-worker updates remain unverified. Scroll memory is session-only; not every nested view is deep-linkable.
- Deploy all changed files at repository root (retain tests directory). Cache v32.

## v33 — Photography, Video & Hybrid Production

- Choose the production type when creating a project. Existing projects without a type continue as video projects; there is no automatic conversion of existing records.
- Photography projects use image targets, orientation, optional still exposure settings and lighting intention. Mark each planned shot set complete when its required coverage is captured; targets are not measured file counts.
- Hybrid projects let you select the default media for new shots in Planner or Library and change individual shot media in the inspector. Changing a shot's media resets its capture flag and retains its settings. Video timing and photo coverage are separate.
- The planner, shot cards, capture view, shot list, CSV and handoff now account for shot media. Handoff format v3 imports versions 1–3; older app versions need updating before importing v3 plans. Device backups retain their existing format with validation for new fields.
- The camera desk and Light Lab remain video-oriented tools; still exposure fields are manual planning values, not verified camera capability recommendations. No change to Creative Lab or portfolio data.
- Tests: run `python tests/v31-smoke.py`, `python tests/v32-navigation.py`, and `python tests/v33-production.py` with Python Playwright and Chromium installed. Offline Chromium tests use mocked local storage and block external assets/service workers; live deployment and physical-device verification remain outstanding.

## v34 planner refinement
Storyboard, compact list and scene board; search, bulk camera/lens/essential assignment, scene duplication and four reusable scene starters. Existing custom image upload is explicitly distinguished from generic framing references. No new project schema. Scene board stacks on mobile.

## v35 Field Capture
Shoot Mode: filter scene and coverage, quick notes, undo last capture, larger actions and optional daylight workspace. Status and notes use existing project fields; filters, undo and daylight state are session-only. Capture marks are manual, not actual file counts.

## v36 Equipment intelligence
Manufacturer-linked reference profiles for Sony A7 IV, a6700, Nikon D5600 and Tamron A063 G2. The recording checker distinguishes resolution and PAL/NTSC normal modes; it is advisory, not a saved shot resolution field. Unknown models retain manual specifications. Exact lens version and mount must be confirmed. No storage schema changes.

## v37 Creative Lab refinement
Full-size reference viewer, linked techniques, challenge focus and recent-draw avoidance. Existing exercise indices and storage formats are unchanged. Reference photos still depend on remote sources. Recent draws are session-only.

## v38 — Offline and performance
Tools → Offline content provides optional downloads, cache counts, cache clearing and update checks. The core shell is precached and served cache-first; updates wait for existing tabs to close before activation. Close all Field Director tabs and reopen after deployment. The first v38 activation clears older photo caches (not project data); redownload references as needed. Photo caches are limited by URL count (320 Pexels, 100 Wikimedia), not bytes. Browsers can evict cached images and opaque responses cannot be verified. Other external image hosts are not supported offline. Export a device backup separately.
Tests: `node tests/v38-worker.cjs` (mock worker), `python tests/v37-lab.py` (offline UI); `python tests/v38-offline.py` requires localhost browser access and could not run here due to administrator network restrictions. Live service-worker lifecycle and downloads require deployment verification.

## v39 — Recipe refinement
All 18 recipes have capture suitability, estimated duration, difficulty, skip guidance and final checks. Personal RAW test records are saved with Creative Lab data and exported as text. No actual image processing or bundled presets.

## v40 — Release readiness
Adds a keyboard skip link, route-change focus, clearer focus indicators, reduced-motion styles, live offline status and shared enhancement for adjacent form labels and dialog headings. No stored-data schema changes. Includes an automated regression runner, GitHub Actions workflow and RELEASE-CHECKLIST.md. The nine offline Chromium suites and simulated service worker suite passed locally. Actual service worker, screen-reader, contrast, device and live deployment checks remain release gates.

## v41 – Community feedback
- Shot Library: three labelled stock references per framing type, with legacy IDs still supported. Movement stills are illustrative.
- Tools → About & credits: searchable stock source register. Commons equipment attribution stays with the equipment.
- Home → Project settings: choose one of 13 stock covers, automatic or minimal; saved independently per project, included in handoff/backup.
- Storyboard: horizontal sequence with cumulative video edit timestamps, still sets and per-scene add controls. Widths are illustrative, not an exact NLE time scale. Compact list and collapsible scene board share order. Drag on desktop or use arrows and scene selectors on touch/keyboard.
- No live image loading or physical device validation in offline tests.

## v42 – Scene board overview
The Scene Board uses two columns on desktop (above 900px), one on smaller screens, scene-level capture and essential-shot metrics, compact shot summaries, and independent collapsible tiles. Shot and scene reordering, cross-scene moves, selection, editing and adding shots remain available. The Compact List and Storyboard are unchanged. No project schema changes. Run `python tests/v42-scene-board.py` for focused regression checks.
