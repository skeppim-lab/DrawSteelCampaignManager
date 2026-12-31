# Architecture

## Overview

```
browser (127.0.0.1:4173)
 ├─ apps/monster-manual   Vue application, compiled        /
 ├─ apps/director         native ES modules                /apps/director/
 ├─ apps/player           native ES modules                /apps/player/
 └─ apps/resources        native ES modules                /apps/resources/
        │ use
 packages/rules · packages/data · packages/theme · packages/i18n
        ▲
 apps/server  ── serves dist/ only, read-only, loopback only
 scripts      ── knowledge/ + apps/ + packages/  →  dist/
```

## Folders

| Path | Role |
| --- | --- |
| `apps/` | What runs: four web applications and the server |
| `packages/` | Shared code without side effects at import |
| `knowledge/` | Bestiary data and its manifest: source of truth |
| `pdfs/` | Third-party reference files, not in version control |
| `scripts/` | Build, verification, data releases, Node.js installer |
| `tests/` | Functional and integration suites |
| `dist/` | Build output, the only folder served. Never edit it. |

## Dependency rules

1. `packages/rules` depends on nothing.
2. `packages/data` depends only on `rules`.
3. `packages/theme` and `packages/i18n` do not depend on applications.
4. Applications may use packages, never each other. The Director and the Monster Manual share data only through the documented browser storage keys.
5. The server knows nothing about the game.
6. Rules live in `packages/rules`, not in views. The Monster Manual keeps its own difficulty calculation, inherited from Steel Cauldron; `tests/encounter-parity.test.ts` proves that both agree.

## Data flow of the Director application

```
click → view → store.update(change) → domain function → rules
                     │
                     ├─ save the campaign to browser storage
                     ├─ createPlayerView() → its own storage entry → player screen
                     └─ redraw the current tab
```

- `domain.js` changes a campaign and has no access to the page or the storage.
- `storage.js` is the only file that uses `localStorage`.
- `dom.js` creates elements from text. There is no path from a string to HTML.

## Decisions

| Decision | Reason |
| --- | --- |
| Local web application, no installer | Works with what Windows already has and is easy to inspect |
| Campaign stored in the browser, not on the server | The server stays read-only, so it holds no private data to attack |
| Fixed port | Browser storage belongs to an address and port; changing port hides the campaign |
| No framework or runtime dependencies in the Director application | Fewer third-party updates, and no compilation needed |
| Vue kept for the Monster Manual | It works and has more than 200 tests; rewriting it adds risk without benefit |
| Whole-tab redraw | Simple and fast enough at this size |
| Player screen as a separate page with its own document | A secret that never reaches the page cannot be shown by mistake |
| One storage entry per campaign | A damaged campaign cannot affect the others |
