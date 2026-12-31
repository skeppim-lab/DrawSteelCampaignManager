# Modules

| Module | Path | Depends on |
| --- | --- | --- |
| [Rules](rules.md) | `packages/rules` | – |
| [Data](data.md) | `packages/data` | rules |
| [Theme](theme.md) | `packages/theme` | – |
| [Languages](i18n.md) | `packages/i18n` | – |
| [Director application](director.md) | `apps/director` | all packages |
| [Player screen](player.md) | `apps/player` | rules, theme, languages |
| [Monster Manual](monster-manual.md) | `apps/monster-manual` | theme, languages, bestiary |
| [Guides and PDFs](resources.md) | `apps/resources` | theme, languages |
| [Local server](server.md) | `apps/server` | – |
| [Tools](tools.md) | `scripts`, `INICIAR_LOCAL.ps1` | data |

The rules between them are in [architecture](../architecture.md#dependency-rules).
