# Local server

`apps/server` · **Goal:** deliver `dist/` to this computer, and nothing else. Node.js without packages.

| File | Responsibility |
| --- | --- |
| `index.js` | Command: `node apps/server/index.js [port]`. Address fixed to `127.0.0.1` |
| `server.js` | `createServer({ root, version })`: order of checks and answers |
| `security.js` | Security headers and accepted hosts |
| `static-files.js` | Which path corresponds to which file, and redirects from old addresses |

## Answers

| Request | Answer |
| --- | --- |
| Other `Host` | 421 |
| Method other than GET or HEAD | 405 |
| `localhost` | 308 to `127.0.0.1`, so there is only one browser storage |
| `/health` | `{ app, version, pid }`, used by the launcher |
| Old addresses such as `/director-v1/` | 308 to the new one |
| File in `dist/` with an allowed extension | 200 |
| Anything else | 404 |

A new page of the Monster Manual needs its path in `MANUAL_ROUTE`. The threats considered are in [SECURITY.md](../../SECURITY.md).

Tests: `tests/integration/server.test.js`.
