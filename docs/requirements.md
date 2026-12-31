# Requirements

Version 3.2.0 · 31 December 2026

## 1. Purpose

Let one Director run Draw Steel from a single, simple screen: know the state of the players, choose monsters and bring them into the world, and follow the battles as they happen.

**User:** the Director, on their own computer. Players do not connect to the application; they can look at a second screen of the same computer.

**In scope:** several campaigns, party, bestiary, battles, world notes, montage tests, negotiations, dice, house rules, player screen, backups, reference PDFs.

**Out of scope:** online play, accounts, cloud storage, maps and tokens, automatic resolution of abilities, a character builder.

## 2. Constraints

- **Local only.** It always runs on a local machine and has no direct connection to the internet. Only installation and maintenance download anything.
- **Privacy and security first.** See [privacy](privacy.md) and [security](../SECURITY.md).
- **One palette** in tune with the game: parchment, forest green and ember. See [theme](modules/theme.md).
- **Documentation in English.** The interface is in Spanish and English.
- **The PDFs are not the owner's work.** See the [disclaimer](../DISCLAIMER.md).

## 3. Modules

What each part is for and how it is used. Technical details are in [modules](modules/README.md).

### Director application (EspacioDM)

| Tab | Goal | How to use it |
| --- | --- | --- |
| Battle | Run a fight | Press *Start battle* once there are heroes and monsters. Type an amount and press *Damage*, *Heal* or *Temporary*. Mark who has acted; *Next round* clears the marks and adds Malice. *End battle* awards Victories. |
| Party | Know the players' state | *Add hero*, then edit any field on the card. *Respite* turns Victories into XP and restores Stamina and Recoveries. *Add retainer* gives a hero an ally, who gains levels with them. |
| Bestiary | Find monsters | Search by name and filter by level, role or organization. *Add to battle* asks how many. Your own monsters can be created here. |
| World | Prepare places, characters, factions, quests and events | Add an entry, keep secrets folded, link monsters, and send them to a battle. |
| Scenes | Montage tests, negotiations, power rolls | Choose the difficulty or attitude and record each result; limits and outcomes are calculated. |
| House rules | Remember the agreements of the table | Add a rule, mark whether it is in use and whether players may read it. Rules are text: they do not change calculations. |
| Campaigns | Manage every campaign, its notes, backup and privacy | *New*, *Open*, *Duplicate*, *Delete* and *Import*, which adds a campaign and never replaces another. *Export* saves the open one; do it after each session. *Erase all data* removes everything from the browser. |

*Undo* reverts the last changes of the open campaign, in any tab. It does not recover a deleted campaign.

### Player screen

**Goal:** let the players follow the game without seeing the Director's secrets. **Use:** press *Player screen* and move the new window to the monitor or television they see. It updates by itself.

| Players see | They never see |
| --- | --- |
| Heroes: Stamina, conditions, resource, Recoveries, turn | Player names, hero notes |
| Enemies once the battle starts: name, state, conditions, turn | Enemies marked *Hide from players*, stat blocks, a battle in preparation |
| Exact enemy Stamina and Malice, only if enabled in *Campaigns* | Difficulty |
| World entries and house rules marked as shared | Secrets, linked monsters, campaign notes, montage tests and negotiations |

Whether an enemy is winded is always shown, because the rules say that creatures can tell.

### Monster Manual

**Goal:** read full stat blocks, create monsters, build encounters and export stat blocks to PDF. **Use:** open *Monsters*, or *Encounter builder*. Monsters created here also appear in the Director's bestiary.

### Guides and PDFs

**Goal:** open the reference PDFs from this computer, next to the notice about their authorship. **Use:** choose a document.

### Supporting modules

| Module | Goal |
| --- | --- |
| Rules | Calculate Draw Steel rules in one place |
| Data | Define, validate and migrate the JSON formats |
| Theme | Provide the single palette, navigation and legal footer |
| Languages | Keep Spanish and English complete |
| Local server | Deliver the built files to this computer only |
| Tools | Build, verify, and release data |

## 4. Requirements

### Functional

| Id | The application must… |
| --- | --- |
| FR-RUL-1 | resolve power rolls, with edges, banes and criticals |
| FR-RUL-2 | calculate winded, dying and dead states, Recoveries and temporary Stamina |
| FR-RUL-3 | give Malice equal to the average Victories at the start, plus living heroes and the round number each round |
| FR-RUL-4 | calculate encounter difficulty from hero levels and Victories, and group minions in squads |
| FR-RUL-5 | calculate montage limits and outcomes |
| FR-RUL-6 | track Interest and Patience in negotiations |
| FR-DAT-1 | save the campaign as a versioned, validated document |
| FR-DAT-2 | upgrade campaigns from earlier releases without deleting the original |
| FR-DAT-3 | reject unsafe, damaged or newer files and explain why |
| FR-DAT-4 | include 437 stat blocks (416 monsters and 21 retainers) and 64 Malice blocks, verified at each build |
| FR-PTY | manage up to 20 heroes |
| FR-RET | give each hero one retainer, who advances with them and counts for the difficulty |
| FR-BTL | run a battle from preparation to its end |
| FR-MON | search monsters and create new ones |
| FR-WLD | keep world entries and link monsters to them |
| FR-SCN | run montage tests, negotiations and rolls |
| FR-CMP | keep several campaigns: create, open, duplicate, delete, export and import them; undo and erase |
| FR-HRL | keep house rules, in use or not, shared with the players or not |
| FR-PLS | show the players a second screen that never contains the Director’s secrets |
| FR-LCH | start once on a fixed port, reuse the running server, and stop |

### Quality

| Id | The application must… |
| --- | --- |
| NFR-PRV | make no request outside this computer |
| NFR-SEC | resist the threats listed in [SECURITY.md](../SECURITY.md) |
| NFR-PUB | contain no private data in the files that are published |
| NFR-UI-1 | use only the shared palette, with WCAG AA contrast |
| NFR-UI-2 | offer every text in Spanish and English |
| NFR-UI-3 | work from phone-sized windows to desktop, and with the keyboard |
| NFR-MNT | build and verify itself with one command |

Test names quote these identifiers.

## 5. Installation

**You need** Windows 10 or 11 and Microsoft Edge or Google Chrome. Other browsers have not been tested. The internet is needed only for steps 1 and 2.

Run in PowerShell from the project folder. If Windows blocks the scripts, first run `Set-ExecutionPolicy -Scope Process Bypass`, which lasts until you close that window.

1. **Node.js.** `.\scripts\install-node.ps1` places a verified portable copy in `.tools\`. Skip it if you have Node.js 22.12 or newer.
2. **Build**, only if `dist\` is missing or the code changed. With the portable copy, make it available first:

   ```powershell
   $env:PATH = "$PWD\.tools\node;$env:PATH"
   npm.cmd run setup
   npm.cmd run build
   ```

3. **Start.** `.\INICIAR_LOCAL.ps1`

**Update:** export the campaign, replace the project files, repeat step 2 and start.

**Uninstall:** use *Erase all data* in the Campaign tab, run `.\INICIAR_LOCAL.ps1 -Stop`, and delete the folder. Nothing is installed in Windows.

## 6. Information still needed

| Topic | Why |
| --- | --- |
| Address and author of the PDF files | Their game content was traced, the files were not. See the [disclaimer](../DISCLAIMER.md) |
| Licence of Steel Cauldron | Its repository states none, so distributing the project is not cleared |

### Answered on 31 December 2026

| Topic | Answer |
| --- | --- |
| Official rulebooks | Not available. [Steel Compendium](https://github.com/SteelCompendium/data-unified) is the reference |
| Second screen for players | Yes, without secrets: version 3.1.0 |
| Several campaigns | Yes: version 3.1.0 |
| House rules | A section to write them: version 3.1.0 |
| `legacy/` | Deleted after verification |
| Retainers | Added: version 3.2.0 |
| GitHub repository | Public, as part of the owner's portfolio, without the PDFs. Nothing is pushed without the owner's request |
