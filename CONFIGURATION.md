# Configuration

**Nothing has to be configured.** The application has no accounts, passwords, API keys, databases or external services, so there is no `.env` file and nothing to replace.

## Optional settings

Environment variables, read from the PowerShell window where the command runs. They hold paths, never secrets.

| Variable | Used by | Default |
| --- | --- | --- |
| `DRAWSTEEL_NODE_PATH` | `INICIAR_LOCAL.ps1`, `EXPORTAR_PDFS.ps1` | Portable Node.js in `.tools\`, then the one in `PATH` |
| `DRAWSTEEL_BROWSER_PATH` | Tests | Installed Edge or Chrome |
| `DRAWSTEEL_EDGE_PATH` | `EXPORTAR_PDFS.ps1` | Installed Edge |
| `DRAWSTEEL_MONSTER_DIR`, `DRAWSTEEL_MALICE_DIR` | `EXPORTAR_PDFS.ps1` | Folders in `knowledge\` |
| `DRAWSTEEL_PDF_OUTPUT` | `EXPORTAR_PDFS.ps1` | `pdfs\` |

```powershell
$env:DRAWSTEEL_NODE_PATH = '<PATH_TO_NODE.EXE>'   # only for this window
```

The port is an option of the launcher: `.\INICIAR_LOCAL.ps1 -Port 4180`. Each port has its own campaigns.

## What the application does on your computer

| Action | Detail |
| --- | --- |
| Permissions | Those of a normal user. Never run it as administrator |
| Files | Reads its own folder. Writes `.tools\`, `node_modules\` and `dist\` inside it. Exports go to your downloads folder |
| Programs | Starts Node.js in the background and opens your browser. Tests also start a browser with a temporary profile |
| Network | Listens on `127.0.0.1` only. Uses the internet only during installation: see [privacy](docs/privacy.md#internet) |

## Never share

- Campaign exports (`*.campaign.json`): they contain notes, secrets and perhaps names of players.
- Your browser profile, where the campaigns are stored.
- PDFs printed from local files, unless you have checked that no page shows a path of your computer.

## Before you publish a copy

Commits show the name and email of your Git configuration. Use the private address that GitHub gives you in *Settings → Emails*, only for this repository:

```powershell
git config user.name  '<PUBLIC_NAME>'
git config user.email '<YOUR_GITHUB_NOREPLY_ADDRESS>'
```
