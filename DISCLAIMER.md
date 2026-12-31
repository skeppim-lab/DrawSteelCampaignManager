# Disclaimer: authorship, licence and credits

## PDFs

**The owner of this project is not the author of the PDF files in `pdfs/`.** The owner downloaded them from the internet and claims no right over them. All rights belong to their respective authors and rights holders.

- They are kept for personal reference at the owner's table.
- They must not be redistributed, published, sold or committed to a repository. `.gitignore` excludes every PDF.
- The application works without them; only the links in the *Guides and PDFs* page stop opening.
- A rights holder who wants a file removed can ask the owner, who will remove it.

### What the files say about themselves

Recorded so that provenance can be settled later. None of this proves permission.

| Files | Stated origin |
| --- | --- |
| `Forgesteel_*.pdf` (4 files) | Spanish guides. Their text calls itself an original synthesis that cites Forge Steel and MCDM. No author is named. |
| `00_…` to `06_…` (7 files) | Bestiary listings that state they derive from Steel Cauldron data. |

The page footers show that these copies were printed from local HTML files with a browser on 15 December 2026. The owner reports that this material is also available through [Steel Compendium](https://steelcompendium.io/), and names it and [Forge Steel](https://forgesteel.net/) as reference sites. On 31 December 2026:

- Every stat block in `knowledge/` was compared with the *Monsters* data of Steel Compendium: name, level, Stamina, EV, speed, stability, free strike, role, organization and size agree.
- Neither the Steel Compendium home page nor the Forge Steel repository offers these Spanish PDFs. The content of forgesteel.net could not be read automatically.

So the **origin of the game content is known**, but the **author and address of the PDF files are not**.

## Draw Steel

Monster Manual · skeppim is an independent product published under the DRAW STEEL Creator License and is not affiliated with MCDM Productions, LLC. DRAW STEEL © 2026 MCDM Productions, LLC.

The [Creator License](https://www.mcdmproductions.com/draw-steel-creator-license) allows game text and mechanics to be reused with the notice above. It does not cover art from the books or the MCDM and DRAW STEEL logos; do not add any. Read the current licence before publishing, since its terms can change.

## Third-party work in this project

| Work | Used for | Licence status |
| --- | --- | --- |
| [Steel Cauldron](CREDITS.md), © 2025 Erik Meier | Base code of `apps/monster-manual` | **Property of Erik Meier.** No licence in the copy received nor in [its repository](https://github.com/erik-meier/monster-library), checked on 31 December 2026. Ask the author before distributing. |
| [Steel Compendium](https://github.com/SteelCompendium/data-unified), by Xentis | Monster and Malice data in `knowledge/`; checking of rules | Published under the DRAW STEEL Creator License. Each file records its source and licence |
| [Forge Steel](https://github.com/andyaiken/forgesteel), by Andy Aiken | Reference only; no code or data copied | GPL-3.0 |
| Fonts and glyphs in `apps/monster-manual` | Icons and headings | Came with Steel Cauldron; not verified |
| npm packages | Build and interface | Listed in `apps/monster-manual/package-lock.json` |

## Use of artificial intelligence

Most of the code, tests and documentation of version 3 was written by Claude, an AI model by Anthropic, under the direction of the project owner. See the [credits](CREDITS.md#claude-ai-contributor).

## No warranty

The software is provided as is. Rules shown on screen are an aid; the official books prevail. This document is not legal advice.
