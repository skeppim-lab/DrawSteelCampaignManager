# Data versioning

Three JSON formats have their own version, independent of the application's.

| Data | Version field | Current | Defined in |
| --- | --- | --- | --- |
| Campaign (saved and exported) | `schemaVersion`, integer | 4 | `packages/data/versions.js` |
| Bestiary (`knowledge/`) | `schemaVersion`, integer, and `dataVersion`, `major.minor.patch` | 1 and 1.2.0 | `versions.js` and `knowledge/catalog.json` |
| Monster Manual exports | `version`, `major.minor` | 1.0 | `apps/monster-manual/src/utils/exportImport.ts` |

## Campaign

A campaign starts with `"format": "drawsteel-campaign"` and `"schemaVersion": 4`.

| Version | Content |
| --- | --- |
| 1 | Releases before 3.0.0: no version field, short keys, stored under `dsdir` |
| 2 | Release 3.0.0: named fields, world entries, montage, negotiation |
| 3 | Release 3.1.0: house rules, player screen options, hidden creatures, shared entries, date of the last save, and the classes Beastheart and Summoner |
| 4 | Current, since 3.2.0: retainers |

**Reading**

- Same version: validated and opened.
- Older: upgraded one version at a time, then validated. The entry of version 1 (`dsdir`) is kept; later versions are replaced when the campaign is next saved.
- Newer: refused, and treated like a damaged one.
- Damaged: refused on import. A stored campaign stays in the list, untouched, where the Director can save a copy or delete it. Another one opens.

**Changing the format.** The schema rejects unknown fields, so *any* added, removed or renamed field needs a new version:

1. Increase `CAMPAIGN_SCHEMA_VERSION`.
2. Update `campaignSchema` and `createCampaign`.
3. Add the upgrade step from the previous version in `campaign.js`. Never edit a published step.
4. Add a test with a real document of the previous version.
5. Add a row to the table above and an entry to the changelog.

## Bestiary

`knowledge/catalog.json` stores the version, the counts and the SHA-256 of each file. A build fails if a file differs from it.

| Change | Part of `dataVersion` |
| --- | --- |
| Correct a text or a number | patch |
| Add monsters or optional fields | minor |
| Remove or rename an `id`, since campaigns refer to it | major |
| Change the structure so that current readers fail | major, and `schemaVersion` |

To release a change:

```powershell
npm.cmd run data:release -- 1.0.1   # validates, then writes the manifest
npm.cmd run data:check
```

Then describe it in `CHANGELOG.md`. Creatures already in a battle keep a copy of their statistics, so a new bestiary does not alter a fight in progress.

The player screen document (`drawsteel.player-screen`) has no version: it is rebuilt at every start and is never imported.

## Monster Manual exports

The same major version is accepted; another one is refused. Files without a version, from earlier releases, are read as 1.0.

## Application

`package.json` follows semantic versioning. A new campaign version needs at least a minor release; dropping support for an old one needs a major release.
