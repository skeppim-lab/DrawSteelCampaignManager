---
name: draw-steel-rules
description: Draw Steel rules as implemented here, and how to check them. Use when changing calculations of power rolls, Stamina, Malice, encounters, minions, montage tests or negotiations, or when adding game content.
---

# Draw Steel rules

The point of view is always the Director's: the world, the players, the monsters and the battles.

- The table of implemented rules is in `docs/modules/rules.md`. Read it before changing a calculation.
- Do not trust memory or knowledge of other games. Draw Steel has no armour class, attack roll to hit, initiative score or death saves.
- Check in this order: [Steel Compendium data](https://github.com/SteelCompendium/data-unified), which has the text of the books (`en/unified/md`); [Forge Steel](https://github.com/andyaiken/forgesteel), only to read, since its licence is GPL-3.0; the guides in `pdfs/`. The owner does not have the official books. `data-rules` and `data-bestiary` are frozen; do not use them. The guides are third-party summaries, not an authority.
- Names repeat between books and levels: compare monsters by book, name and level.
- Retainers are allies on the heroes' side. Never offer them as opponents or count their EV.
- House rules are text written by the owner. Do not turn them into calculations unless asked.
- If the sources do not settle a question, ask the owner. Do not invent monsters, kits, ancestries or abilities as if they were official.
- Calculations go in `packages/rules` as pure functions, with a test that quotes the numbers of the source. If the Monster Manual repeats the calculation, keep `encounter-parity.test.ts` passing.
- Use the official terms: Director, Stamina, Recovery, Victories, Malice, Heroic Resource, winded, edge, bane.
