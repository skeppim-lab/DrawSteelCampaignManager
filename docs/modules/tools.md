# Tools

**Goal:** build, verify and start without manual steps.

| File | Use |
| --- | --- |
| `INICIAR_LOCAL.ps1` | Start, reuse or stop the application. Options: `-Port`, `-NodePath`, `-NoBrowser`, `-Stop` |
| `scripts/install-node.ps1` | Download a portable Node.js to `.tools\` and check its SHA-256 |
| `scripts/build.mjs` | Validate data, compile, and replace `dist/` only if everything succeeded |
| `scripts/verify.mjs` | Build and run every check in parallel |
| `scripts/data.mjs` | `check`, `bundle`, `release <version>` |
| `scripts/catalog.mjs` | Functions shared by the previous two |

`-Stop` ends only the process that identified itself through `/health`, and only if it is Node.js.

Tests: `launcher.test.js`, `catalog.test.js`.
