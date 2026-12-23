# Architecture

```
src/
  data/    Content: shot types, techniques, styles, recipes, catalogue, photo credits
  model/   Rules, with no page or storage code: schema, project, gear, library, exposure, transfer
  store/   db.js (IndexedDB) and store.js (state, saving, undo, migration)
  ui/      Shared parts, icons, diagrams, drag, router, offline
  views/   One file for each screen
  styles/  tokens.css, then one sheet for each area
tools/build.mjs   Bundles src/ into app.js, app.css and sw.js
```

Dependencies point one way: views use ui, store and model; model uses data; nothing in model knows about the browser. That is why the rules can be tested in milliseconds.

## Rules that keep it dependable

1. **One project shape.** `normaliseProject()` is the only way anything becomes a project, whether from storage, a file or an old version. It returns a complete valid record or throws a readable error.
2. **One way to change it.** Screens call `edit(p => …)` with an operation from `model/project.js`. That gives undo, saving and view updates without each screen handling them.
3. **Views hold no copies.** List, Scenes, Storyboard, Timeline and Shoot all read `p.shots`, so they cannot disagree.
4. **Unknown old fields are kept** in `project.legacy`, never dropped.
5. **Positions in some lists are saved.** Exercises, recipes and styles are referred to by index. Add to the end only.

## Decisions

| Decision | Why | Cost |
|---|---|---|
| Preact and htm for screens | Rewriting the page on each change loses focus and scroll position and needs hand-written escaping. These update only what changed and escape text by default. Together they are a few KB | Two small libraries, bundled, nothing loaded from elsewhere |
| esbuild, with the result committed | GitHub Pages stays a plain upload, and the app opens from a folder, where browsers refuse separate modules | Run a build after editing the source |
| IndexedDB in place of localStorage | Far more room, writes one project at a time, and saves are all or nothing | Not readable by hand in developer tools |
| A revision number on each project | Detects that another tab saved first. Both versions are kept | A clash leaves a second project to tidy up |
| Old data copied, never moved | You can go back to version 42 and find it as you left it | Uses that space until you clear it |
| 81 bundled photographs, 6.1 MB | Shows examples offline, with clear licences | A larger download, fetched only as viewed |
| Diagrams for shots with no picture | A photograph of a stranger beside "Portrait of Maia" misleads. A diagram shows framing only | Plainer until you add a picture |

No account, server, paid service, tracking or advertising was added.

## Saving

A change updates memory at once and is written about an eighth of a second later. When the page is hidden or closed, the open project is also written immediately to a small journal and recovered at the next start. If saving fails, a red banner stays up, your work stays on screen, and backup still works.

## Departures from the brief

- **Planner is called Plan**, to match Shoot as a verb and fit a phone.
- **Techniques, styles, practice, editing and portfolio live in Library.** They are for learning and are used between shoots. A sixth destination would have pushed the working ones closer together on a phone.
- **Exposure tools live in Gear**, and open from any shot with that shot's settings filled in.
- **The catalogue lists names, not specifications.** Reliable specifications were not available for most models, so it says so. Three cameras and one lens have details, each with the maker's page linked.
