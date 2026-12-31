# Deployment

**The only supported deployment is a local machine.** The application must not be hosted on a website, a shared server or a tunnel (ngrok, port forwarding). It has no authentication, and the right to redistribute the PDFs and the Steel Cauldron code has not been established.

## On this computer

Follow [Installation](requirements.md#5-installation). `INICIAR_LOCAL.ps1`:

1. Looks for the application on port 4173 and reuses it if it is running.
2. Otherwise finds Node.js: `-NodePath` or `DRAWSTEEL_NODE_PATH`, then `.tools\node`, then `PATH`.
3. Starts the server hidden, waits for `/health` and opens the browser.

The server keeps running until `-Stop` or until Windows shuts down.

## On another computer of your own

1. Export the campaign.
2. Copy `INICIAR_LOCAL.ps1`, `package.json`, `apps\server`, `dist` and, if wanted, `.tools`. This is enough to run it, offline from the first moment if `.tools` is included.
3. Start it there and import the campaign.

`dist` contains the PDFs. Delete `dist\pdfs` if the copy is not for you.

## Release checklist

1. Update `version` in `package.json` and `CHANGELOG.md`.
2. `npm run verify` and `npm run audit`.
3. Start it, open an existing campaign, and export it.
4. Before sharing outside your computers: resolve the open points in [DISCLAIMER.md](../DISCLAIMER.md).

## Continuous integration

`.github/workflows/verify.yml` runs the same verification when the project is pushed to GitHub. It publishes nothing and has read-only permission. 

### Public repository

The repository is public by the owner's decision, as part of a portfolio. The application is still meant to run only on a local machine. Before each push:

1. `npm run verify` and `npm run audit`.
2. `git status` and `git diff --cached --stat`: no PDFs, campaigns or personal files.
3. `git config user.email` shows the private address of GitHub: see [Configuration](../CONFIGURATION.md#before-you-publish-a-copy).
4. The open points of the [disclaimer](../DISCLAIMER.md) are resolved.

Deleting a file in a new commit does not remove it from the history, nor from the copies that others have made.

## Problems

| Symptom | Solution |
| --- | --- |
| "Running scripts is disabled" | `Set-ExecutionPolicy -Scope Process Bypass` in that window |
| "Port 4173 is used by another program" | Close that program. `-Port 4180` also works, but the campaign saved on 4173 will not be visible there |
| The campaign from an earlier release is not visible | Earlier launchers could move to 4174, 4175… Start with `-Port 4174` (and so on), export the campaign, then import it on 4173 |
| The campaign disappeared | Use the same browser and address (`127.0.0.1:4173`). If the browser data was cleared, import the last export |
| "dist\ is missing" | Build it: step 2 of the installation |
