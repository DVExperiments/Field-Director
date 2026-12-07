# Field Director v11 — Production dashboard and gear

Deploy the contents of this folder at the root of your GitHub Pages repository. Keep the same URL to preserve browser-saved projects. Export your projects before upgrading. This is a static, local-first application; no account or backend is needed.

## Getting started
- On a fresh browser, create a blank project or import a Field Director plan. No workout template is created.
- The current project selector on Home, Storyboard, Shot List and Shoot Mode switches between independent saved productions. The Projects button opens the project manager, including create, finish, reopen, duplicate, delete and backups.
- Home includes a prominent Shot List shortcut, duration comparison, capture totals, brief, scene overview, assigned gear and quick tools.
- Set the **target final video duration** in Client Brief (seconds). A new project has no target until entered. Older projects retain their existing duration value; review it against the actual brief. The dashboard and storyboard compare the sum of planned edit durations against this target. The recording total is separate and excludes setup and retakes. Overlapping or alternative clips mean the edit total is an estimate, not a guarantee of coverage.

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
