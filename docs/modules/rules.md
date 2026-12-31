# Rules

`packages/rules` · **Goal:** every Draw Steel calculation, once, as pure functions. No page, storage or files. Import from `packages/rules/index.js`.

| File | Main exports |
| --- | --- |
| `constants.js` | `CLASSES`, `CLASS_RESOURCES`, `CONDITIONS`, `ANCESTRIES`, `KITS`, `ROLES`, `ORGANIZATIONS`, `ABILITY_TYPES` |
| `dice.js` | `rollD10()`, `resolvePowerRoll({ dice, modifier, edges, banes })` |
| `stamina.js` | `windedValue`, `recoveryValue`, `staminaState`, `applyDamage`, `applyHealing`, `gainTempStamina` |
| `encounter.js` | `startingMalice`, `roundMalice`, `partyStrength`, `difficultyThresholds`, `encounterDifficulty`, `encounterValue`, `minionSquads`, `minionsAlive` |
| `retainer.js` | `RETAINER`, `retainerLevel`, `retainerStamina`, `retainerBenefits`, `retainerAtLevel` |
| `scenes.js` | `montageLimits`, `montageOutcome`, `montageVictories`, `NEGOTIATION_ATTITUDES`, `resolveArgument`, `negotiationStatus` |

## Implemented rules

| Rule | Calculation |
| --- | --- |
| Power roll | 2d10 + modifier: tier 1 up to 11, tier 2 from 12 to 16, tier 3 from 17. A natural 19 or 20 is tier 3 |
| Edge and bane | One net: ±2. Two: no bonus, moves one tier |
| Winded, Recovery | Half and a third of maximum Stamina, rounded down |
| Death | Heroes at the negative of their winded value; creatures at 0 |
| Temporary Stamina | Absorbs damage first; does not stack |
| Malice | At the start, the average of the heroes' Victories. Each round, including the first, living heroes + round number |
| Heroic Resource | Starts a battle equal to Victories |
| Hero strength | 4 + 2 × level. The party gains one average hero per 2 average Victories |
| Difficulty | With *S* = party strength and *H* = one average hero: trivial below S−H, easy below S, standard to S+H, hard to S+3H, extreme above |
| Minions | The printed EV is for four. Squads of up to eight share Stamina |
| Retainers | One per hero, at the hero's level but never below their own. 6 Recoveries; they die like heroes. In the difficulty they count as one more hero of their level, without Victories |
| Retainer, per level above the starting one | Stamina +9 each level; free strike +2 at 3, 6 and 9; signature ability +1 to tier 1 at even levels and to tiers 2 and 3 at every level; one ability at 4, 7 and 10 |
| Montage (success/failure for five heroes) | Easy 5/5, moderate 6/4, hard 7/3; ±1 per hero, minimum 2; two rounds |
| Negotiation (Interest/Patience) | Hostile 1/2, suspicious 2/2, neutral 2/3, open 3/3, friendly 3/4, trusting 3/5 |

Checked on 31 December 2026 against the text of the books in [Steel Compendium](https://github.com/SteelCompendium/data-unified) (commit `9638b88`), which also gave the lists of classes, kits, ancestries and conditions. The owner does not have the books. When the official book disagrees, the book prevails: add a test with the correct value, then change the code.

Class heroic resources are not gained automatically each turn, and conditions are reminders without automatic effect. The application reminds of the characteristic increases of a retainer (levels 2, 5 and 8) but does not apply them, since the player chooses.

The book does not say whether retainers add Malice. Here they do not: Malice counts living heroes.

Tests: `rules.test.js`, `retainers.test.js`.
