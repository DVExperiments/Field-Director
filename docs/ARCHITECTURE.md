# Architecture

```
src/
  data/    Content: shot types, techniques, styles, recipes, catalogue, photo credits
  model/   Rules, with no page or storage code: schema, project, gear, library, exposure, transfer,
           shooting (the second order), resources (templates and presets)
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
3. **Views hold no copies.** List, Scenes, Storyboard, Timeline and Shoot all read `p.shots`, so they cannot disagree. The shooting order is a list of shot ids, never a copy of the shots.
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

## Two orders, one set of shots

`p.shots` is the editing order, as it always was. `p.shootOrder` is either `null` or an array of every shot id.

- `null` means shooting follows the edit. This is the default for new and older projects. The first change to the shooting order fills the array, and from then on neither order moves the other.
- `sortShots(p)` in `schema.js` runs after any operation that adds, removes or moves shots. It keeps the array complete: missing ids are placed after the shot they follow in their scene, unknown and repeated ids are dropped. No screen has to remember to do this.
- Locations, dates and call times stay on scenes. A shot can override the location, and has optional `subject`, `outfit` and `pose`.
- Headings are worked out from the shots in sequence (`runs()`), not saved. A location visited twice shows twice, marked "Back again".
- `suggestOrder()` returns ids and changes nothing. It reads only recorded values, keeps captured shots first, puts dates in order, and never replaces an order without the person pressing the button.

## Templates and presets

There are four kinds that hold shots (`project`, `scene`, `set`, `shot`) and one that holds settings (`camera`).

- The first four share one shape. `content` is a small project that passes through `normaliseProject()`. One `capture()` lifts part of a project out and one `insert()` puts it in, with new ids. A shot combination is a `set`, so it needed no separate system.
- A preset stores only the values it should change. `presetPatch()` turns it into an ordinary shot edit.
- Each is one record in the existing `kv` store, under `resource:<id>`, with its own revision number. The database version did not change, so version 43 can still open the same database.
- Pictures are shared by id, because a stored picture never changes. The clean-up counts projects and templates, and does nothing if any record cannot be read.
- Kits are referred to by id and name and looked up when used. There is no second kit system.
- The ready-made scenes appear as built-in templates and are read from `data/shots.js`. They cannot be saved over.

## Saving

A change updates memory at once and is written about an eighth of a second later. When the page is hidden or closed, the open project is also written immediately to a small journal and recovered at the next start. If saving fails, a red banner stays up, your work stays on screen, and backup still works.

## Departures from the version 44 brief

- **The shooting order follows the edit until you change it.** Giving every older project two unrelated orders at once would mean arranging simple shoots twice.
- **No separate "group" records.** Headings come from the shots, so there is nothing to keep in step.
- **Templates and presets share one Library tab.** They are used from where the work happens: New project, Add scene, Add shots, the shot editor and Exposure tools.
- **Resetting the edit to match the shoot keeps each shot in its scene.** Scenes run in the order they are first shot. If the shoot returns to a scene, an exact copy is not possible, and the app says so first.
- **Pictures and camera settings inside a template are not edited in place.** Use the template in a project, change it there, then save it again and choose Replace. A second copy of the shot editor would have been needed otherwise.

## Departures from the version 43 brief

- **Planner is called Plan**, to match Shoot as a verb and fit a phone.
- **Techniques, styles, practice, editing and portfolio live in Library.** They are for learning and are used between shoots. A sixth destination would have pushed the working ones closer together on a phone.
- **Exposure tools live in Gear**, and open from any shot with that shot's settings filled in.
- **The catalogue lists names, not specifications.** Reliable specifications were not available for most models, so it says so. Three cameras and one lens have details, each with the maker's page linked.
