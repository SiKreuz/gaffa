---
status: accepted
date: 2026-11-18
supersedes:
superseded-by:
paths: ["LICENSE", "package.json", "packages/ui/package.json"]
---

# License: AGPL-3.0-or-later

## Context

The repo is going public (#163). Without a license, public code stays "all rights reserved": others may read it, but not run, change or share it. Gaffa is a self-hosted web app that other bands could run themselves, and we never host it for anyone else (ADR-0015). All dependencies use permissive licenses (MIT, Apache-2.0, ISC, BSD, MPL-2.0, OFL), so none of them limits the choice.

## Options

- **No license**: public to read, but nobody may use it.
- **MIT**: shortest and fully permissive, but anyone may sell a closed, hosted fork.
- **Apache-2.0**: like MIT, with an explicit patent grant; the same closed-fork risk.
- **GPL-3.0**: copyleft only on distribution; a hosted fork never has to share its changes.
- **AGPL-3.0**: copyleft that also covers network use; the usual choice for self-hosted apps (Immich, Plausible, Nextcloud).
- **Source-available (PolyForm Noncommercial, BUSL)**: blocks commercial use, but isn't open source.

## Decision

We choose **AGPL-3.0-or-later**. Bands that host Gaffa for themselves aren't affected. Anyone who offers a modified version to other people over a network has to publish their changes under the same license. The `LICENSE` file is the unmodified text from gnu.org, and both `package.json` files carry the SPDX id. The band's name, logo and colors are settings, not part of the repo, so the license covers only the code.

## Consequences

- Good: Gaffa can't be turned into a closed product, and self-hosting stays free of conditions.
- Good: "or later" lets the code move to a future AGPL version without asking every contributor.
- Bad: some companies avoid AGPL code entirely, which means fewer contributors or reusers.
- Bad: switching to a more permissive license later needs the consent of every contributor.
