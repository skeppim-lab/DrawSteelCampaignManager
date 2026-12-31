# Monster Manual

`apps/monster-manual` · **Goal:** consult and create monsters, build encounters and export stat blocks to PDF. Vue 3, Pinia and Vite, based on Steel Cauldron by Erik Meier, who owns that code: see the [credits](../../CREDITS.md).

| Folder | Content |
| --- | --- |
| `src/views`, `src/components` | Pages and pieces |
| `src/stores` | Monsters, custom Malice and encounters, with their storage |
| `src/utils` | Difficulty, export and import, PDF, sanitising, validation |
| `src/data/monsters-bundle.js` | Generated from `knowledge/`; do not edit |
| `scripts/` | Conversion of the original data; developers only |

## Changes from the original

- Every `v-html` goes through `$safeHtml` (`src/utils/sanitizeHtml.ts`).
- External links, donation links and the public hosting configuration were removed.
- Movement types are arrays. They were `Set` objects, which were lost when saving.
- Difficulty limits include their upper value, like the shared rules.
- Retainers can be read, with their advancement abilities, but not added to an encounter.
- Colours follow the shared [theme](theme.md); dark mode was removed.

## Storage

Its keys are listed in [privacy](../privacy.md#what-is-stored). The Director application reads `customMonsters`, and never writes it except in *Erase all data*. These monsters are common to all campaigns.

## Commands

From the project root: `npm run build`, `npm run test:manual`. `EXPORTAR_PDFS.ps1` regenerates the bestiary PDFs with Edge and overwrites those in `pdfs/`. It turns off the page footer of Edge, which would print the path of the local file.

`clone-monsters` downloads data from GitHub. Review the result and release a new bestiary version before building.
