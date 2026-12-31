# Privacy

## Summary

The application collects nothing. Everything you write stays in the browser profile of this Windows account until you export or erase it. There are no accounts, cookies, analytics, advertising or automatic updates.

## What is stored

In the browser's `localStorage` for `http://127.0.0.1:4173`:

| Key | Content | May contain personal data |
| --- | --- | --- |
| `drawsteel.campaign.<id>` | One entry per campaign: heroes, battle, world, notes, house rules | Yes: player names, notes |
| `drawsteel.active-campaign` | Which campaign is open | No |
| `drawsteel.player-screen` | What the player screen shows | Hero names; never player names |
| `dsdir`, `drawsteel.campaign` | Campaign of earlier releases | Yes |
| `customMonsters`, `customMaliceFeatures` | Your monsters | Unlikely |
| `savedEncounters`, `encounterAutosave` | Monster Manual encounters | Unlikely |
| `recentlyViewedMonsters`, `templateMonster` | Navigation helpers | No |
| `drawsteel-locale` | Language | No |

Exported files (`*.campaign.json`) are plain, unencrypted text in your downloads folder. The server writes no log and never receives the campaign.

## Good practice

- Write aliases instead of real names, above all if minors play.
- Do not write health, contact or other sensitive information in the notes. If a player shares a safety limit, record the topic, not the reason.
- Before sending an exported file to anyone, remember that it includes the secrets and every note.
- Keep backups in a folder that is not synchronised with a cloud service, or accept that the provider will hold a copy.
- Before opening the player screen, check what is marked *Visible to players*.
- Ask players before keeping data about them, and delete it when the campaign ends.

## Erasing

*Campaigns → Delete* removes one campaign. *Erase all data* removes every key above. Delete exported files yourself. Undo cannot recover the data afterwards.

## Internet

During play, nothing is requested outside this computer; the browser is instructed to block it and an automated test checks it. The internet is used only when you run:

| Command | Contacts |
| --- | --- |
| `scripts/install-node.ps1` | nodejs.org |
| `npm run setup`, `npm run audit` | registry.npmjs.org |
| `clone-monsters` in the Monster Manual (developers only) | github.com |

These services see your IP address, as with any download. They receive no campaign data. The browser itself may contact its maker; that is outside this application.
