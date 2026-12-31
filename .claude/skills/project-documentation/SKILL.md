---
name: project-documentation
description: Documentation rules of this project. Use whenever writing or changing any document, code comment, README, changelog entry or requirement, and after finishing any change in behaviour.
---

# Documentation

- **Always write documentation in English**, including comments, changelog and commit messages, even when the owner writes in Spanish. Reply to the owner in their language. The interface is in Spanish and English.
- Update the documents in the same change as the code:

| Change | Update |
| --- | --- |
| Anything the user notices | `CHANGELOG.md` |
| A feature or its use | `docs/requirements.md` |
| Responsibility or exports of a module | `docs/modules/<module>.md` |
| Module boundaries or a decision | `docs/architecture.md` |
| A JSON format | `docs/data-versioning.md` |
| Something stored | `docs/privacy.md` |
| Server, dependencies, downloads | `SECURITY.md`, `docs/deployment.md` |
| Third-party material | `DISCLAIMER.md` |

- Keep the statement that the owner is not the author of the PDFs and downloaded them from the internet. Never present their origin as known.
- Requirement identifiers (`FR-…`, `NFR-…`) are defined in `docs/requirements.md` and quoted by the tests.
