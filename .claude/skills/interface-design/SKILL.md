---
name: interface-design
description: Visual and interaction rules of this project's interface. Use when creating or changing any page, view, component, style, colour, icon or interface text.
---

# Interface

Simple and beautiful, always with the same colours, in tune with Draw Steel: parchment, forest green, ember.

- Use only the variables of `packages/theme/tokens.css`. No colour codes in applications and no second theme.
- The user is a Director in the middle of a game. The most frequent action must be one click away; the rest goes in a dialog or a folded section.
- One `primary` action per area. `danger` is only for damage and deletion.
- The player screen is read from a distance: large text, no controls.
- Do not show secrets of the world unfolded: players may see the screen.
- Ask for confirmation only for what *Undo* cannot recover or what ends a battle.
- Every text goes in `packages/i18n/messages.js`, in Spanish and English. Conditions and ability names stay in English.
- Contrast at least 4.5:1, visible focus, labels on every control, no information given by colour alone.
- It must work at 390 px wide without horizontal scrolling.
- No book art, official logos or remote fonts.

After a visual change, look at real screenshots in both sizes, not only at the tests. Reference: `docs/modules/theme.md`.
