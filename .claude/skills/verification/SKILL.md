---
name: verification
description: How to build, test and verify this project. Use before saying that a change is finished, when a test fails, or when writing functional or integration tests.
---

# Verification

A change is finished when `npm run verify` passes. If Node.js is not in `PATH`, use `.tools\node`, or `scripts\install-node.ps1`.

- **Functional** (`tests/functional`): one function or one journey against its requirement.
- **Integration** (`tests/integration`): server, applications, storage, files and launcher together.
- Correcting an error starts with a test that fails because of it.
- Never skip a test, or make it pass, when its data is missing. Make it fail.
- Wait for conditions, not for fixed times. Use `tests/support/browser.js`, which has its own profile; never the owner's browser.
- Run independent checks at the same time; `verify` already does.
- Report exactly what was run and what failed. `npm run audit` uses the internet and is run separately.

Details: `docs/testing.md`.
