# Moving from an earlier version

## On the same device and web address

The first time version 43 opens, it reads the data saved by versions 9 to 42 and copies it to the new storage in a single step. Either everything readable is copied or nothing is. The old records are **not changed or removed**.

Copied: projects with their scenes, shots, pictures, settings, gear, notes, takes and interviews; My gear, kits, wishlist and imported catalogue rows; practice sessions; editing notes; portfolio; style files.

If a project cannot be read, it is named on screen and left in place. If something looks wrong later, use **Settings, Data from the previous version, Bring in copies again**. Copies are added beside what you have.

## From files

| File | Import under |
|---|---|
| Plan files (`.fdplan.json`), versions 1 to 3 | Projects, Import |
| Project and library exports, including those from before version 9 | Projects, Import |
| All-data backup | Settings, Restore |
| Practice journal or portfolio plan | Their pages in Library, or Settings |

Imported projects are always added as new ones. Restoring a backup updates a project only when the backup is newer than your copy. Gear, practice, portfolio and style files are replaced only if you tick them and confirm.

## What changes on the way

- Stages become scenes and keep their names and order.
- "Unassigned / verify camera" becomes no camera chosen.
- A location of "Mixed" or "Outdoor / unknown" becomes blank.
- Editing checklists from before version 17 describe different steps. They are kept in your data but not shown.
- Fields version 43 does not use, such as tone, are kept inside the project and included in exports.
- Pexels pictures chosen for shots are kept and load when you are online. Offline, a diagram shows instead.

## Going back to version 42

Put the version 42 files back at the same address. Your old projects are as you left them. Work done in version 43 is not in them, and version 42 cannot open version 43 files. If you use version 42 again and then return, Projects offers to add those changes as copies.

## For developers

- Projects have `schema: 10`. Plan files are `field-director-plan` version 4 and backups `field-director-device-backup` version 2. Newer numbers are refused with a message.
- To change the shape: raise `SCHEMA`, handle the older shape in `normaliseProject()`, and keep the test fixtures in `tests/fixtures` passing. Those files were written by the real version 42 app.
