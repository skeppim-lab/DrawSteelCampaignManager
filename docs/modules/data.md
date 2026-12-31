# Data

`packages/data` · **Goal:** define and protect the JSON formats. The version strategy is in [data versioning](../data-versioning.md).

| File | Main exports |
| --- | --- |
| `versions.js` | Format names and schema versions |
| `schemas.js` | `campaignSchema`, `monsterSchema`, `maliceSchema`, `catalogManifestSchema` |
| `validate.js` | `validate(value, schema)` → list of `{ path, message }`; empty when valid |
| `player-view.js` | `createPlayerView(campaign)`: the only data the players receive |
| `campaign.js` | `createCampaign`, `createHero`, `parseCampaign`, `serializeCampaign`, `upgradeCampaign`, `CampaignError` |

## Reading a campaign

```js
const { campaign, fromVersion } = parseCampaign(text)
```

It checks the size (5 MB), the JSON, the version, upgrades, and validates. Any failure throws `CampaignError` with a stable `code` that the interface translates, and `details` with the first invalid fields.

`validate.js` supports only the part of JSON Schema that the project uses; the list is at the top of the file. A keyword not listed there has no effect.

## Limits

20 heroes with one retainer each, 200 creatures in a battle, 500 custom monsters, 1000 world entries, 200 house rules, 100 000 characters of notes.

## Bestiary

`knowledge/` holds one file per monster. `scripts/catalog.mjs` validates it and produces `dist/data/bestiary.json` for the Director application and a module for the Monster Manual.

Six monsters (Compulsion Eye, Demolition, Mover Eye, Necrotic Eye, Toxic Eye and Zapper Eye) have no organization in the source data. They are kept as received.

The 21 retainers of the *Monsters* book have `organization: "Retainer"`, `ev: 0` and `advancement`: the abilities to choose from at later levels, their own (`kind: "retainer"`) or those of their role (`"role"`). They are allies: no application offers them as opponents. The Kobold Shieldbearer has unusual values for a kobold (size 2, free strike 6); they are kept as the source gives them.

Tests: `campaign-data.test.js`, `player-view.test.js`, `catalog.test.js`.
