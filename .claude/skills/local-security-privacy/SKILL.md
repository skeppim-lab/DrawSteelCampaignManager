---
name: local-security-privacy
description: Offline, security and privacy rules of this project. Use before adding a dependency, link, font, image, request, import, stored field, server route, PDF or anything that is downloaded, published or shared.
---

# Local, secure and private

The application always runs on a local machine and must have **no direct connection to the internet**. Security and privacy come before convenience.

## Never

- Request, link to or load anything from another host while the application runs: APIs, CDNs, remote fonts, analytics, update checks.
- Bind the server to an address other than `127.0.0.1`, add CORS headers or write endpoints, or serve anything outside `dist/`.
- Relax the Content Security Policy to make something work.
- Insert strings as HTML. Director: `h()` from `dom.js`. Monster Manual: `$safeHtml`.
- Deploy, publish, commit or push without the owner's request. The GitHub repository is public by the owner's decision (portfolio): do not change its visibility, and treat everything pushed as published.
- Commit PDFs, campaigns or credentials, or paths and email addresses of the owner. Commits use the noreply address of GitHub.
- Show the owner's private data in a report: say where it is, not what it says.
- Give the player screen anything except what `createPlayerView()` returns, or share something by default.
- Use real players' data in tests or examples.

## Always

- Validate imported files with `packages/data` before using them.
- Add new storage keys to `FIXED_KEYS` in `apps/director/storage.js` and to `docs/privacy.md`.
- Pin and verify downloads needed by the installation, and tell the owner that they use the internet.
- Ask the owner before deleting their files.
- Prefer code of our own over a new dependency. If one is necessary, run `npm run audit`.

## Copyright

The PDFs are not the owner's work. Do not redistribute them or extract their art. Draw Steel text needs the Creator License notice, which every page shows; official logos and book art are not allowed.

Reference: `SECURITY.md`, `docs/privacy.md`, `DISCLAIMER.md`.
