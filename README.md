# Field Director NAS v4 — Studio
Upload all files and the assets folder to the root of your existing GitHub Pages repository. Keep the same URL to migrate v2/v3 local progress. Export a backup before updating. Reload until the Studio UI appears, then wait for OFFLINE READY and test airplane mode. The old offline cache is replaced by v4.

Open Shoot designer to edit the seeded 26-shot NAS plan, add scenes, add from the 16 illustrated recipes, assign a camera, set recording and edit duration separately, reorder within scenes or change scene, and export CSV. Coverage uses the same storyboard records. Add camera profiles in Camera; verify their frame rates and resolution yourself. Nikon D5600 uses official 1080p 24/25/30/50/60 modes (nominal rates). Reference images are original illustrative SVGs, not photos; upload your own image per shot. Local browser storage is not synced; image uploads can exhaust browser storage, so export backups. Blank plan clears storyboard only, not interview/log data.

Validation: JavaScript syntax and basic mocked-DOM smoke test. Browser navigation blocked by environment; live visual and offline behavior not verified. Test on phone before leaving.

## v5 photo library
Open Library while online and select Save photos for offline use. Verify all photos load and test airplane mode. Source links and alternative references are included. No photographs are bundled; browser caching depends on network and browser support.

## v6 — Light Lab
Open from Home, Camera, Lighting, or the shot inspector. HTTPS is required for phone camera access (GitHub Pages provides this). Start camera and grant permission; tap the preview for spot analysis. The histogram is relative processed image data, NOT a calibrated lux/EV measurement. Enter EV100 manually, choose an approximate scene preset, or calculate EV100 from a correctly exposed reference's aperture, shutter and ISO. No automatic EXIF extraction or automatic light measurement. Lock two exposure parameters and solve the third, include ND and compensation, and save to an assigned shot. Camera access stops when leaving the lab or hiding the page. Actual DSLR settings must be applied manually and tested. Offline app shell includes light.js; existing photograph cache is preserved. Browser/phone camera permissions and actual live operation require device testing.

## v7 unified production workflow
Production contains Plan (editable storyboard) and Shoot (focused capture queue). Both use the same board and existing local-storage key. Mark captured advances to another outstanding shot in the selected scene; Next remaining does not mark a shot complete. Missing essential shots are computed across the whole plan. Previous coverage navigation is consolidated into Production. Existing Light Lab and library remain available. Browser/device testing is still required.

## v8 — Mobile studio redesign
- Reference-inspired near-black palette, coral actions, rounded cards, swipeable production scenes and a floating four-tab navigation. Desktop retains a sidebar.
- Home scene cards open the corresponding Shoot Mode scene; quick tools open existing modules. No project data schema or storage-key changes.
- Deploy every file, including `ui.js`, `ui.css` and `sw.js`. The v8 shell cache retains the v5 photographic cache. Photo previews still require successful loading/caching of the original remote photographs.
- Tested the inlined app in Chromium at a 390 × 844 viewport with simulated local storage: Home, scene navigation, capture, Plan, Library, Tools and Light Lab. Live URL navigation was blocked in this environment, so real hosting, camera permissions, remote photographs and offline service worker behaviour remain unverified.

## v9 — reusable project library

- Home → My projects opens the browser-local library. Create a blank project or reuse the CrossFit NAS template. Existing v8 production is migrated on first launch; its old storage snapshot is retained.
- Each project independently stores its storyboard, scenes, capture flags, camera assignments and exposure, brief, interviews and production log. New projects copy the current camera inventory, but subsequent changes are project-specific.
- Draft, in progress and completed are organisational statuses. Finish warns about missing essential shots; completed projects remain editable and can be reopened. Duplicate plan copies planning data and resets captures, interviewees and production notes/takes.
- Back up one project or the whole library; importing v4–v8 storyboard-format project backups or v9 library backups creates separate copies. No cloud sync. Storage quota and browser data clearing can affect persistence. Export regularly, especially if using uploaded reference photos.
- Deploy all files including projects.js and sw.js. Reload online to update the offline cache before going offline.

Validation: JavaScript syntax checks and Chromium mobile-size DOM tests using injected app HTML and simulated localStorage passed for creating a blank project, adding/editing a shot, saving independent project records, switching back to NAS, finishing and duplicating a project, and generic interview/brief screens. Live navigation is restricted in the test environment; real browser persistence across refresh, migration on the deployed site, service worker behaviour, photo delivery and physical-device testing remain to be verified.
