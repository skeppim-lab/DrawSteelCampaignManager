# Director application

`apps/director` · **Goal:** the screen used during the game. Native ES modules without dependencies.

| File | Responsibility |
| --- | --- |
| `main.js` | Joins the parts, draws the open tab, keeps focus and scroll |
| `store.js` | Current campaign, `update()`, 30 levels of undo |
| `storage.js` | The only access to `localStorage`; the library of campaigns, those of earlier releases, and the player screen's entry |
| `domain.js` | Actions on a campaign: heroes, battle, world, scenes |
| `bestiary.js` | Loads and searches monsters, including those of the Monster Manual |
| `dom.js` | Buttons, fields and dialogs |
| `views/*.js` | One file per tab, plus shared pieces |

## How it works

- `store.update(change)` gives a copy of the campaign to `change`. If it fails, nothing changes; otherwise it is saved and redrawn.
- A view receives `context` (`store`, `t`, `update`, `bestiary`, `ui`…) and returns an element.
- `ui` holds what is not part of the campaign, such as filters and open sections. It is not saved.
- Drawing waits until the mouse button is released, so leaving a field and pressing a button is a single gesture.
- `library`, in `main.js`, opens, creates, duplicates and deletes campaigns. Undo does not cross from one to another.
- After each change, `createPlayerView()` publishes what the player screen shows.
- If the campaign changes in another browser tab, this one adopts it.
- Creatures copy their statistics when they enter the battle, so later changes to the bestiary do not affect them.
- A retainer (`views/retainer.js`) is stored with the campaign, drawn inside the card of their mentor, and leaves with them. `domain.js` updates their level with the mentor's. Their stat block is read from the bestiary.

## Add a feature

1. The calculation, if it is a game rule, in `packages/rules`.
2. The action in `domain.js`, with a test.
3. The control in its view, with texts in `messages.js`.
4. If it stores a new field, follow [data versioning](../data-versioning.md#campaign).

Tests: `director-domain.test.js`, `retainers.test.js`, `director-ui.test.js`, `suite.test.js`.
