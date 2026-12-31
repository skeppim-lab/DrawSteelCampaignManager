# Testing and verification

`npm run verify` builds the application and then runs every check at the same time, in under a minute. It fails if any check fails.

| Check | Command | Covers |
| --- | --- | --- |
| Build | `npm run build` | Validates the bestiary, compiles, assembles `dist/` |
| Functional | `npm run test:functional` | Each function against its requirement, and the Director application's journeys in a real browser |
| Integration | `npm run test:integration` | Server, applications, storage, files and launcher working together |
| Monster Manual | `npm run test:manual` | Unit tests of the Vue application |
| Types and lint | part of `verify` | Vue application |
| Known vulnerabilities | `npm run audit` | npm packages. Separate because it uses the internet |

Functional and integration tests use the built files, so build first if you run them alone.

## Functional suite

| File | Subject |
| --- | --- |
| `rules.test.js` | Draw Steel calculations |
| `campaign-data.test.js` | Validation, upgrade and rejection of campaigns |
| `director-domain.test.js` | Actions on a campaign |
| `player-view.test.js` | Fields that reach the players |
| `catalog.test.js` | Bestiary, manifest and search |
| `interface.test.js` | Palette, contrast and languages |
| `director-ui.test.js` | Journeys in the browser |
| `documentation.test.js` | Links and requirement identifiers |
| `publication.test.js` | No private data in the files to publish |
| `retainers.test.js` | Retainers |

## Integration suite

| File | Subject |
| --- | --- |
| `server.test.js` | Security of the server and content of `dist/` |
| `suite.test.js` | Offline operation, upgrade of old campaigns, backup, player screen, hostile content, both applications together |
| `launcher.test.js` | Start, reuse and stop on Windows |

## Browser

`tests/support/browser.js` controls the installed Edge or Chrome with real clicks and keys, in a temporary profile. Your own profile and campaigns are never touched. Set `DRAWSTEEL_BROWSER_PATH` if the browser is not found.

## Writing tests

- Quote the requirement identifier in the name of the `describe` block.
- Check what the user sees or what is stored, not internal details.
- Wait for a condition, never for a fixed time.
- A correction starts with a test that fails.
