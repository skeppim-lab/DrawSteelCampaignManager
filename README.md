# Draw Steel Director Table

A local toolkit for running [Draw Steel](https://www.mcdmproductions.com/draw-steel-creator-license) as the Director (game master): campaigns, heroes, monsters, battles, world, montage tests, negotiations and house rules, with a second screen for the players that never shows secrets. The interface is in Spanish and English and shows the names *Monster Manual · skeppim* and *EspacioDM*.

It runs only on your computer. Once installed it never connects to the internet, has no accounts and sends no data anywhere.

## Start

You need Windows 10 or 11, and Edge or Chrome. No account, key or password is needed. Read the scripts before you run them, as with any download.

Install once (this is the only part that uses the internet), in PowerShell from this folder:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-node.ps1   # skip if Node.js 22.12+ is installed
$env:PATH = "$PWD\.tools\node;$env:PATH"
npm.cmd run setup
npm.cmd run build
powershell -ExecutionPolicy Bypass -File .\INICIAR_LOCAL.ps1
```

The first command puts a portable Node.js in `.tools\` and checks its SHA-256. The last starts the application and opens <http://127.0.0.1:4173/>; from then on it is the only one you need. Details: [Installation](docs/requirements.md#5-installation) and [Configuration](CONFIGURATION.md).

| Task | Command |
| --- | --- |
| Start without opening the browser | `.\INICIAR_LOCAL.ps1 -NoBrowser` |
| Stop | `.\INICIAR_LOCAL.ps1 -Stop` |
| Build and run every check | `npm run verify` |

**Export your campaign after each session** (Campaigns tab). Campaigns live in the browser, and clearing the browser data deletes them.

## Documentation

| Document | Content |
| --- | --- |
| [Requirements](docs/requirements.md) | Purpose, modules, how to use and install them, requirement identifiers |
| [Configuration](CONFIGURATION.md) | Optional settings, permissions, what never to share |
| [Architecture](docs/architecture.md) | Module boundaries, data flow, decisions |
| [Modules](docs/modules/README.md) | Technical reference of each module |
| [Data versioning](docs/data-versioning.md) | Version strategy of every JSON format |
| [Testing](docs/testing.md) | Functional and integration suites, verification |
| [Privacy](docs/privacy.md) · [Deployment](docs/deployment.md) · [Security](SECURITY.md) | What is stored, how it runs, threat model |
| [Disclaimer](DISCLAIMER.md) | Authorship of the PDFs, licence and credits |
| [Credits](CREDITS.md) | Erik Meier, Claude (AI) and other authors |
| [Changelog](CHANGELOG.md) | What changed in each version |

## Credits

**Developed with AI:** most of version 3 was written by [Claude](https://claude.com/claude-code), by Anthropic, under the direction of the project owner. It may contain errors.

The Monster Manual is based on [Steel Cauldron](https://github.com/erik-meier/monster-library) by **[Erik Meier](https://github.com/erik-meier)**. That code is his property, © 2025 Erik Meier. All the credits are in [CREDITS.md](CREDITS.md).

## Legal notice

Monster Manual · skeppim is an independent product published under the DRAW STEEL Creator License and is not affiliated with MCDM Productions, LLC. DRAW STEEL © 2026 MCDM Productions, LLC.

The PDFs that the *Guides and PDFs* page lists were **not written by the owner of this project**; they were downloaded from the internet. They are not in the repository, so in a downloaded copy those links do not open. Read [DISCLAIMER.md](DISCLAIMER.md) before copying or sharing anything.
