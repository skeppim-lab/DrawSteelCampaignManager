# Security

## Threat model

The application serves one person on one computer. What it protects is the campaign (which may contain players' names), the rest of the files on the computer, and the absence of network traffic.

| Threat | Defence | Test |
| --- | --- | --- |
| Another device on the network opens the application | The server listens on `127.0.0.1` only; the address is a constant, not an option | `tests/integration/server.test.js` |
| A website reaches the local server (DNS rebinding) | Requests with any other `Host` get 421; no CORS headers are sent | same |
| Reading files outside the application | Only `dist/` is served, with an extension allowlist, no dot-segments, and links resolved before the check | same |
| Malicious campaign or monster file | 5 MB limit for campaigns, strict schema that rejects unknown fields, text inserted only as text; the Monster Manual sanitises its HTML with DOMPurify | `campaign-data.test.js`, `suite.test.js` |
| Code or a library tries to send data out | Content Security Policy `default-src 'none'`, `connect-src 'self'`: the browser blocks it | `suite.test.js` |
| Players see the Director's secrets on the second screen | The screen receives a separate document with an explicit list of fields; nothing is shared by default | `player-view.test.js`, `suite.test.js` |
| Tampered or accidentally edited bestiary | SHA-256 manifest checked at every build | `catalog.test.js` |
| Private data published by accident | `.gitignore`, and a test that rejects PDFs, keys, email addresses and paths of a computer in the files to publish | `publication.test.js` |
| Compromised download at installation | Node.js is pinned by SHA-256; npm packages by the lock file's integrity hashes, installed with `--ignore-scripts` | manual |

## Known limits

- Anyone who can use the same Windows account can read the browser storage and the exported files. Nothing is encrypted. Use a Windows password and disk encryption.
- The player screen protects what is *displayed*. It runs in the Director's browser, so do not hand that computer to a player.
- Browser extensions with access to all sites can read the page. Use a browser profile without extensions if this matters.
- Other programs on the computer can call the local server. They obtain only the public application files; the campaign is never on the server.
- `style-src` allows inline styles, required by Vue bindings and by the PDF export. Inline scripts are forbidden.
- The Monster Manual has no size limit for imported files: a huge one can freeze its tab.
- Scripts for developers (`clone-monsters`, `process-monsters`) download and replace the bestiary. Review the changes before accepting them.
- PDFs are sent without a Content Security Policy because the browser's viewer does not work with one. Open only PDFs you trust.

## Rules for changes

1. Never add a request to another host, a remote font, telemetry or an update check.
2. Never bind to another address or add a write endpoint to the server.
3. Never insert strings as HTML without `$safeHtml`; in the Director application, never insert HTML.
4. Validate every imported file before using it.
5. Never commit campaigns, PDFs or tokens.
6. Give the player screen data only through `createPlayerView()`.

## Maintenance

Run `npm run audit` now and then (it uses the internet), update packages with `npm update --prefix apps/monster-manual`, then run `npm run verify`. To update Node.js, change the version and the SHA-256 in `scripts/install-node.ps1` using the official `SHASUMS256.txt`.

## Reporting a problem

On GitHub, use *Security → Report a vulnerability*, which is private. If it is not available, open an issue that only asks for a private contact, without details. Do not attach real campaigns.
