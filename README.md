# Field Director 43

Version 43.2.0. If you already use an earlier version 43, replace the files in the same way and press **Reload** when the app says a new version is ready.

Plan, shoot and review photo and video productions. It runs in the browser, keeps everything on the device, and needs no account.

## Upgrade from version 42

1. In your current version, open **Tools**, find **Data & backups** and press **Export everything**. Keep the file.
2. In your GitHub Pages repository, delete the old application files and upload the contents of this folder in their place. **Keep the same web address.** Your projects are stored against that address, so a new address starts empty.
3. Open the site, wait a few seconds, then open it again. The first visit may still show version 42 while the new one installs.
4. Projects shows a green message saying how many projects moved across. Your old data stays on the device, unchanged. See [docs/MIGRATION.md](docs/MIGRATION.md).

The site needs only these: `index.html`, `app.js`, `app.css`, `sw.js`, `manifest.json`, `icon.svg` and `assets/`. The other folders are the source, tests and documentation. They do no harm if uploaded.

## Try it without publishing

Double-click `index.html`. Everything works except installing as an app, the offline worker and the device camera, which browsers allow only on a secure web address. Projects made this way are separate from those on your site; move them with a backup.

## Change the code

You need Node.js 20 or later. `app.js`, `app.css` and `sw.js` are generated, so edit `src/` and rebuild.

```
npm install
npm run dev      # http://localhost:4173, rebuilt each time you load the page
npm run build    # writes app.js, app.css and sw.js
```

Commit the three generated files with your source changes. GitHub Pages then needs no build step.

## Test it

```
npm test                              # data model, import, migration, gear, exposure
npx playwright install chromium       # once
npm run test:browser                  # the app in a real browser
```

Set `CHROMIUM_PATH` to use a Chromium you already have. Set `ORIGINAL` to an unpacked copy of version 42 to include the upgrade test, which is skipped otherwise.

## Documents

| File | What it covers |
|---|---|
| [AUDIT](docs/AUDIT.md) | What was found in version 42, with evidence |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | How it is built now, and why |
| [CHANGELOG](docs/CHANGELOG.md) | Everything that changed |
| [FEATURES](docs/FEATURES.md) | Where every version 42 feature went |
| [TESTING](docs/TESTING.md) | Passed, failed and not performed |
| [MIGRATION](docs/MIGRATION.md) | Old projects, files and going back |
| [KNOWN-LIMITATIONS](docs/KNOWN-LIMITATIONS.md) | What is unresolved |
| [RECOMMENDATIONS](docs/RECOMMENDATIONS.md) | What to look after next |
| [SOURCES](docs/SOURCES.md) | Where the guidance and equipment data come from |
| [PHOTO-CREDITS](docs/PHOTO-CREDITS.md) | Photographers and licences |
