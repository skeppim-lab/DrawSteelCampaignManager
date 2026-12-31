---
name: data-versioning
description: Version rules for the campaign, bestiary and export JSON formats. Use when adding, renaming or removing a stored field, editing files in knowledge/, or changing import, export or migration code.
---

# JSON data

- **Campaign:** the schema rejects unknown fields, so any change of fields needs a new `CAMPAIGN_SCHEMA_VERSION`, an upgrade step and a test with a document of the previous version. Never edit a published step.
- When a new field could reveal something to the players, read `docs/modules/player.md`.
- Never discard a campaign that cannot be read, and never overwrite one from a newer version.
- **Bestiary:** after changing `knowledge/`, run `npm run data:release -- <version>`. Patch: corrections. Minor: additions. Major: an `id` removed or renamed. Never edit `catalog.json` by hand.
- **Monster Manual exports:** increase `EXPORT_VERSION`; another major version is refused.
- `apps/monster-manual/src/data/monsters-bundle.js` and `dist/` are generated. Do not edit them.
- Record each change in `CHANGELOG.md` and in `docs/data-versioning.md`, which has the full procedure.
