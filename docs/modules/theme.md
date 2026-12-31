# Theme

`packages/theme` · **Goal:** the same colours and frame on every page.

| File | Content |
| --- | --- |
| `tokens.css` | The palette, fonts and radius. The only place where the palette is defined |
| `base.css` | Common elements: navigation, buttons, fields, footer |
| `dom.js` | `h()`: creates elements from text, never from HTML |
| `site-shell.js` | `siteNav()` and `siteFooter()`, with the legal notice |

## Palette

| Token | Colour | Use |
| --- | --- | --- |
| `--ds-parchment` | `#f4efe5` | Page |
| `--ds-surface`, `--ds-surface-sunken` | `#fffaf1`, `#eee4d4` | Cards; secondary buttons |
| `--ds-line` | `#d2c2aa` | Borders |
| `--ds-ink`, `--ds-ink-muted` | `#2c382e`, `#59654f` | Text |
| `--ds-forest`, `--ds-forest-deep` | `#354337`, `#243129` | Navigation, battle bar |
| `--ds-ember`, `--ds-ember-strong`, `--ds-ember-deep` | `#c96f3d`, `#93482b`, `#713c29` | Accents; main action |
| `--ds-moss`, `--ds-blood`, `--ds-gold` | `#4f6b3e`, `#a13c34`, `#8a5a12` | Healthy; damage and deletion; winded |

## Rules

- Use the tokens; do not write colours in an application.
- One main action (`primary`) per area. Red is only for damage and deletion.
- Fonts come from the system or from local files. Never from the internet.
- Text contrast is at least 4.5:1. A colour never carries meaning alone.
- Do not use art from the books or the official logos.

Tests: `interface.test.js`.
