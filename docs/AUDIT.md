# Technical audit of version 42

The build was unpacked, run in Chromium with outside sites blocked, and used on desktop (1280 px) and phone (390 × 844) sizes before anything was changed. Each finding says how it was established. **Verified** means it was seen happening or measured. **Risk** means the code allows it but it was not seen. **Recommendation** is a judgement.

## What it is

A static site of 35 scripts and 9 or more stylesheets, about 422 KB of JavaScript, loaded in order into one global space. Screens are HTML strings written into the page, with 427 inline click handlers and about 498 top-level globals. The main `render` function is replaced 15 times, each version wrapping the last. Data lives in `localStorage`. There is a service worker and no build step.

The ideas in it are good: one shot record shared by planning and shooting, a local-first approach, exposure help, reusable gear, and well written editing and practice content. The problems are mostly in how it stores data and how features accumulated.

## Critical

### 1. Two open tabs erase each other's work. Verified
A shot added in one tab was gone after the second tab saved. The whole library is one record, and each tab writes its own copy of all of it.
**Affects** `projects.js`, `data-backup.js`. **Fix** One record per project with a revision check; keep both versions on a clash. **Benefit** No silent loss.

### 2. Storage fills up after about 38 reference pictures. Verified
With pictures of about 130 KB, saving failed at around 38. After that the edit being saved is reverted. All projects share this one limit of roughly 5 MB.
**Affects** `projects.js`, shot pictures. **Fix** Move to IndexedDB and store pictures separately. **Benefit** Room for hundreds of pictures, and a failed save no longer undoes your typing.

### 3. The portfolio Content plan crashes once it has a post. Verified
`ReferenceError: c is not defined` in `pfPosts`. The page is unusable for anyone who has planned a post, though the data is intact.
**Affects** `portfolio.js`. **Fix** Rewritten, with a test that opens the page with posts present.

## High

### 4. The main phone tasks start below the screen. Verified
At 390 × 844 the first storyboard card was 1,545 px down the page and **Mark captured** was 1,094 px down. Someone on location had to scroll before every tick.
Editing gear had the same fault: with 23 items, **Edit** opened a form 2,166 px down the page on desktop and 3,367 px down on a phone, and left you at the top.
**Fix** A compact planner header, a fixed capture bar in Shoot, and editors that open over the page.

### 5. Shots cannot be dragged on touch screens. Verified in code, not on a device
Reordering uses the browser's HTML5 drag events, which touch browsers do not send. Arrow buttons were the only route.
**Fix** One pointer-based handle for mouse, pen and touch, plus arrow keys.

### 6. Backups from before version 9 are refused. Verified
A backup without a `board` gives "Invalid plan structure", though the app itself could upgrade that data when it was in the browser.
**Fix** One reader for every older shape.

### 7. Structure makes every change risky. Verified by counting
Fifteen chained replacements of `render` mean load order decides behaviour, and later files patch strings produced by earlier ones. Finding 3 is a typical result.
**Fix** Modules with one data model and one way to change it.

## Medium

### 8. The same thing in several places. Verified
Six destinations, plus Lab with its own nested tabs, plus Home and Tools repeating links to the others. Storyboard, list and shoot each had their own tab sets.
**Fix** Five destinations, each with one row of tabs.

### 9. The shot editor shows everything at once. Verified
Fifteen controls and 1,678 px of page for any shot, however simple. **Fix** Essentials first, the rest in sections that remember whether you opened them.

### 10. Catalogue hides some products and implies more than it knows. Verified
Names were compared without "+", so one of each pair disappeared: RODE VideoMic Pro and Pro+, NTG4 and NTG4+, Atomos Ninja V and V+. None of the 397 rows had recording rates and nearly all specifications read "Confirm exact model". Some rows linked to retailers and used retailer thumbnails, which the README itself says needed permission.
**Fix** Correct matching, names only, no retailer links or images.

### 11. Model names sent to Wikimedia without asking. Verified in code
Browsing the catalogue started lookups for visible items. **Fix** One lookup per press of a button.

### 12. Library pictures need a connection. Verified
The 48 example pictures came from Pexels at view time, so the library had none offline until each had loaded once. A third of them were fitness pictures, one for every shot type. **Fix** 81 bundled photographs across subjects, with credits.

### 13. A numeric target length is dropped on import. Verified
`duration: 90` became blank; only text was accepted. **Fix** Both accepted.

### 14. Spreadsheet export of the storyboard can run formulas. Verified in code
A title starting with `=` was exported as is. The portfolio export already guarded against this. **Fix** The same guard everywhere.

## Low

- One client's brief and interview questions ship inside `index.html` for everyone. Verified.
- Camera advice is written for one camera, the Nikon D5600, in shared code. Verified.
- Library search updated only when you left the field. Verified.
- The included test `tests/v38-offline.py` fails: it expects four offline groups and version 41 added a fifth. The other 12 suites pass. Verified.

## Performance: mostly fine

With 507 shots the storyboard drew in 192 ms (9,902 page elements), the list in 56 ms and a tick in 22 ms. These did not justify a rewrite. The first load made 41 requests, now 6.

## Status of each area

| Area | Status |
|---|---|
| Projects: create, switch, duplicate, finish | Working. Deleting was permanent |
| Storyboard, list, sequence | Working. Poor on phones |
| Shoot mode | Working. Main button off-screen on phones |
| Client brief, interviews, notes, takes | Working. Spread over several pages |
| Plan sharing and import | Partly working (findings 6 and 13) |
| Device backup | Working for its own version |
| Gear inventory and kits | Working |
| Gear catalogue | Partly working (10 and 11) |
| Light Lab and Camera assistant | Working, overlapping |
| Shot library | Working online |
| Creative Lab: styles, exercises, techniques, editing | Working. Deeply nested |
| Portfolio | Content plan broken, rest working |
| Offline | Working. Outdated test |

## Strategy chosen

**Significant restructuring with the content and data kept.** Repairing in place would have left findings 1, 2 and 7, which come from the foundations. Starting over would have discarded good content and put existing projects at risk. The screens and storage were rebuilt, and shot guidance, exercises, techniques, recipes, starters and the model index were carried across.

## Not checked

Live Pexels and Wikimedia pictures, the published GitHub Pages site and real phones could not be reached from the audit environment.
