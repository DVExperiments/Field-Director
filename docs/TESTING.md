# Testing report

Version 44.0.0, tested in Chromium on Linux with a local web server. The final run used an unpacked copy of 43.2.0 with the version 44 update files copied over it. Repeat it with the commands in the [README](../README.md).

## Result

| Suite | Passed | Failed | Skipped |
|---|---|---|---|
| Data rules (`npm test`) | 64 | 0 | 0 |
| Shooting order, new | 14 | 0 | 0 |
| Templates and presets, new | 16 | 0 | 0 |
| Planner | 13 | 0 | 0 |
| Data, files and tabs | 12 | 0 | 0 |
| Shoot, gear, library, settings | 10 | 0 | 0 |
| New and opened items appear in view | 7 | 0 | 0 |
| Refinements in 43.1 | 7 | 0 | 0 |
| Project covers | 5 | 0 | 0 |
| Your scenarios | 4 | 0 | 0 |
| Screen sizes | 5 | 0 | 0 |
| Contrast, offline, updates, scale | 6 | 0 | 0 |
| **Total** | **163** | **0** | **0** |

Most browser tests also fail if the page reports an error or contacts an outside site.

## What the version 44 tests cover

**Shooting order.** Reordering each order by mouse, by touch on a phone and by keyboard while the other stays still. Shared edits and ticks. Adding, duplicating, removing and moving between scenes. Capturing, skipping, returning and adding a shot in Shoot. Both resets. Headings, whole groups and suggestions. Search and bulk moves. Copies, plan files, backups, spreadsheets, text and reports. Photo projects.

**Templates and presets.** Making and using all five kinds, in new and existing projects. New ids and working links to equipment and pictures. Presets changing only their own settings. Editing, replacing, duplicating, deleting and undoing. Originals and projects staying untouched. Import, export, backup and restore. Damaged files. Pictures surviving after their project is deleted. Two tabs. Offline.

**Upgrading.** 43.2.0 replaced by 44.0.0 at the same address with a project and picture in place, and plan and backup files written by 43.2.0.

### Version 43 tests

All 113 passed on 43.2.0 before work began. After it, all 69 browser tests and 44 data tests pass. Five were changed because the behaviour changed on purpose, and two were extended:

| Test | Change |
|---|---|
| Search, filter, scenes and templates; Shoot scene filter; scenes appear where you can see them (phone and desktop) | Ready-made scenes are now under Add scene |
| Import a version 42 plan and export it | Plan files are now version 5 |
| Every screen fits (extended) | Now also visits the version 44 screens |
| 500 shots stay responsive (extended) | Now also times the shooting order and a suggestion |

### Going back

Checked by hand with a script, not in the test suite: 43.2.0 put back over version 44 opened its untouched project, reported the changed one without deleting it, and refused a version 44 plan file with a clear message. Returning to version 44 showed both projects.

## The seven scenarios

These were scripted runs through the real interface. **No person other than the developer has used this version,** so they show that each job can be completed, not that people find it easy.

| Scenario | Test | Result |
|---|---|---|
| Portrait photographer | Template, gear, shoot, finish | Passed |
| Promotional video | Target length drives the edit | Passed |
| Documentary | Interviews and B-roll in separate scenes | Passed |
| Complex film | Five scheduled scenes, bulk changes, moves, export | Passed |
| Phone on location | Capture, undo, notes and finish at 390 × 844 with touch | Passed |
| Existing user | Data and files written by the real version 42 | Passed |
| First visit | Empty start to a project with shots | Passed |

## Measured against version 42

| | Version 42 | Version 43, and 44 unless noted |
|---|---|---|
| Requests to load the app | 41 | 6 |
| First shot on a 390 × 844 phone | 1,545 px down | 306 to 336 px down |
| Capture button on that phone | 1,094 px down, off screen | Ends at 834 px, on screen |
| Name field after pressing Edit on gear, desktop | 2,166 px down, off screen | 104 px down |
| The same on a phone | 3,367 px down, off screen | 104 px down |
| Reference pictures before saving failed | About 38 | 60 stored, limit not reached |
| Draw the storyboard with about 500 shots | 192 ms | 54 ms |
| Mark a shot with about 500 shots | 22 ms | 69 ms |

Marking a shot in a very long list is slower than before, though still quick.

With 500 shots, version 44 took 72 ms to open the shooting order and 28 ms to work out a suggestion.

## Problems found by testing and fixed

In version 44:
- On a phone the suggestion window and the shooting list were wider than the screen.
- The place-in-the-other-order label squeezed shot names on a phone. It now leads the line below.
- Saving a template that another tab had changed would have replaced that change. Both are now kept.
- Filter buttons in Shoot's shot list could collapse. This was already possible in version 43.

In version 43:

- The app could stay on "Opening your projects" if storage answered too quickly.
- Ticked recipe steps were archived on reload.
- A dialog could wipe the first characters typed into it, and ignored Escape for an instant.
- At 320 px some pages scrolled sideways, and some labels overlapped in the shot editor.
- Pressing Enter to name a kit opened the box again. Version 43.0.0 had this fault, because its tests clicked the button instead.
- In 43.0.0, new scenes, shots and sessions could be added below the visible page.
- On a phone held sideways, the header left too little room in Shoot.

## Version 42's own tests

Twelve of its 13 suites passed on the untouched original. `v38-offline.py` failed because it expects four offline groups and there are five. They test the old screens, so they do not apply to version 43.

## Not performed

- Real phones, tablets or cameras
- Safari and Firefox
- GitHub Pages
- Loading Pexels or Wikimedia pictures, and Find a photo online
- The phone's own share sheet
- Screen readers
- Printing on paper
- darktable recipes on RAW files
- Sessions with real users
