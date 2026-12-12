# Field Director v40 — release checklist

## Automated checks
Install Python, Node.js and Playwright (`pip install playwright`, `python -m playwright install chromium`). Run `python tests/run-regression.py` from the repository root. Set `CHROMIUM_PATH` if using a custom Chromium binary. GitHub Actions workflow is included (ensure hidden `.github` directory is uploaded).

The baseline includes nine offline Chromium suites (v31–37, v39, v40) and one simulated worker suite. Offline browser tests inline repository assets, block external requests and simulate localStorage; they do not establish live deployment reliability. Run `python tests/run-regression.py --live-offline` on a machine that permits loopback HTTP to exercise actual service worker caching.

## Before deploying
- Export an all-data backup from Tools and keep it outside the browser.
- Upload the changed files preserving directory structure; this patch expects v39 installed.
- Confirm the workflow passes on GitHub. Close all Field Director tabs and reopen after deployment.

## Manual release gates (not yet verified)
- Windows Chrome/Edge and mobile Android Chrome/iOS Safari: project creation, each planner view, photo/video/hybrid capture, notes, undo, reload persistence.
- Keyboard: Tab and Shift+Tab through controls, skip to main, navigation focus, dialogs, cancellation; screen-reader check with NVDA or VoiceOver. Verify names on all forms, including nested controls; automatic label association is intentionally limited to clearly adjacent labels or available descriptive metadata.
- Verify text contrast and touch target sizes throughout all pages, including daylight mode. Check 200% zoom and reduced-motion preferences. No WCAG conformance claim is made.
- Export a populated backup, restore into an isolated test browser profile, and compare records; verify that a failed save warns and preserves prior data.
- Check online reference photos and credits, then download a reference group and reload offline. Clear only image caches and verify project data survives.
- Verify camera permission prompts and Light Lab on hardware. Verify camera profiles against exact model and recording settings.
- Test Darktable recipes using real RAW photographs; guidance is not a validated preset collection.
- If a regression occurs, preserve the backup and report the version, browser, steps and console errors. Restore prior application files as a complete compatible release; do not mix versions or clear storage to troubleshoot.

## Deferred
Full screen-reader/contrast audit, physical-device testing, live GitHub Pages and service worker verification, real RAW tests, IndexedDB migration, and deeper architectural consolidation. v40 is a release candidate, not a certification of production readiness.
