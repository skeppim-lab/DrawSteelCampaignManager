# Player screen

`apps/player` · **Goal:** show the players what the Director shares, and nothing else. How to use it is in the [requirements](../requirements.md#player-screen).

```
campaign → createPlayerView() → drawsteel.player-screen → storage event → player.js
```

- `packages/data/player-view.js` builds a new document field by field. A field added to the campaign stays private until it is added there.
- The Director application writes it after each change. The page reads only that entry and the language.
- The page has no links or buttons, so nothing in it leads to the Director application.
- Both windows must belong to the same browser and profile.

## Show something new

1. Decide whether it could reveal something. If so, add an option that is off by default.
2. Add the field to `createPlayerView()` and to the list in `player-view.test.js`, which fails until you do.
3. Draw it in `player.js`, with texts in `messages.js`.

Tests: `player-view.test.js`, `suite.test.js`.
