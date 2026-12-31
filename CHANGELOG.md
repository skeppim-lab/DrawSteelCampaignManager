# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/). Versions follow [Semantic Versioning](https://semver.org/). Data formats have [their own versions](docs/data-versioning.md).

## [Unreleased]

### Added

- `CREDITS.md`: Erik Meier is credited as original author of the Monster Manual and owner of the Steel Cauldron code, also in the README, the disclaimer and the application.
- Notice that the project was developed with AI, with Claude credited as contributor.

### Fixed

- The second of two quick clicks could be lost in the Director application on a busy computer.

## [3.2.0] – 2026-12-31

Campaign format 4 · Bestiary 1.2.0 · Monster Manual exports 1.0

### Added

- The 21 retainers of the *Monsters* book, with the abilities they gain at levels 4, 7 and 10.
- One retainer for each hero: they gain levels with their mentor, appear beside them in the battle, the party and the player screen, and count for the difficulty.

### Changed

- Lightbender, Lightbender Pouncer and Noncombatant list walking as their movement, like the other monsters.
- The installation steps in the README work for a copy downloaded from the repository.

### Security

- PDFs exported with `EXPORTAR_PDFS.ps1` no longer show the path of the local file.
- A test rejects private data in the files to publish, and `.gitignore` covers keys, settings, copies and databases.
- The PDF export escapes unexpected HTML; the data scripts no longer build shell commands and always work in their own folder.
- Monsters with reserved identifiers are refused on import. The actions of the workflow are pinned by commit.

## [3.1.0] – 2026-12-31

Campaign format 3 · Bestiary 1.1.0 · Monster Manual exports 1.0

### Added

- Player screen: a second window that follows the game without the Director's secrets, with options for exact enemy Stamina and Malice, and a button to hide a creature.
- Several campaigns: create, open, duplicate and delete them.
- House rules, which can be shared with the players.
- Lightbender, Lightbender Pouncer and Noncombatant, with Lightbender Malice.
- Beastheart and Summoner classes, and the kits Boren, Corven, Raden and Vuken.

### Changed

- Importing adds a campaign instead of replacing the open one.
- A campaign that cannot be read stays in the list, where a copy of it can be saved.
- Rules and bestiary checked against Steel Compendium.

### Removed

- `legacy/`, at the owner's request.

## [3.0.0] – 2026-12-31

Campaign format 2 · Bestiary 1.0.0 · Monster Manual exports 1.0

### Added

- New Director application with six tabs: battle, party, bestiary, world, scenes and campaign.
- World entries (places, characters, factions, quests, events) with secrets and linked monsters.
- Montage tests, negotiations, power rolls, undo, and a button to erase all data.
- Explicit modules: `packages/rules`, `data`, `theme` and `i18n`.
- Versioned campaign and bestiary, validation, and automatic upgrade of earlier campaigns.
- Functional and integration suites, `npm run verify` and a continuous integration workflow without deployment.
- Documentation in English, project skills, and a disclaimer about the authorship of the PDFs.
- Portable, verified Node.js installer.

### Changed

- The project folder is reorganised into `apps/`, `packages/`, `knowledge/`, `scripts/`, `tests/` and `docs/`.
- One palette in the whole application. Dark mode of the Monster Manual removed.
- The launcher uses a fixed port, reuses the running server and can stop it.
- Custom monsters of the Monster Manual appear in the Director's bestiary.
- jsPDF, vitest and other packages updated.

### Fixed

- Malice in the first round was wrong.
- Campaigns seemed to disappear when the launcher moved to another port.
- Custom monsters lost their movement types when saved.
- Difficulty at the exact upper limit of each level.
- Unreadable language button in the Monster Manual.
- `npm run build` depended on a missing folder.
- Two test files passed without checking anything because their data was missing, and the PDF tests ignored their errors.

### Removed

- External links, donation links, and public hosting configuration.
- Example kits, ancestries and skills that were not from Draw Steel.
- Earlier versions of the Director application, start page, server and duplicates of the PDFs: moved to `legacy/`, not deleted.

### Security

- Imported files could run code in the page. Text is now inserted as text or sanitised.
- The server exposed the whole project folder. It now serves only `dist/`, rejects foreign hosts and sends a Content Security Policy.
- 8 known vulnerabilities in production packages, one of them critical, resolved.

## [2.0.0] – 2026-12-15

Translated from the original Spanish log.

### Added

- Spanish and English selector with a saved preference.
- Start page with direct access to EspacioDM and the monster search.
- Suggestions for kits, ancestries, skills and languages, and limits for numeric fields in the party.
- Tests for translation and character encoding.

### Changed

- "Forja del Director" renamed to **EspacioDM**, and Steel Cauldron presented as **Monster Manual**, under the **skeppim** name.
- Common palette of orange, cream, earth and green.

### Fixed

- Damaged character in the index title, and contrast of navigation links and buttons.
