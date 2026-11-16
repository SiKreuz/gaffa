---
status: accepted
date: 2026-11-16
supersedes:
superseded-by:
paths:
  ["src/lib/user/server/avatar.service.ts", "src/routes/avatars/**", "src/routes/auth/callback/**"]
---

# Profile pictures come from Pocket ID and are copied on login

## Context

Members want a profile picture wherever the app shows them (#261). Pocket ID (ADR-0002) already keeps a picture per user and sends its URL as the OIDC `picture` claim. The CSP allows images only from the app itself (`img-src 'self' data:`).

## Options

- **Upload in the app**: a second place to manage the picture, plus upload UI, validation and resizing here.
- **Hotlink the `picture` URL**: no storage, but the CSP needs the Pocket ID origin, which is only known at runtime, and pictures break whenever Pocket ID is down.
- **Copy the picture on login and serve it from the app**: one place to manage it, no CSP change, works while Pocket ID is down.

## Decision

We copy the picture on login. The callback fetches the `picture` URL (only when it has the issuer's origin, without following redirects, with a 5 second timeout), accepts PNG, JPEG, WebP or GIF up to 5 MB, and stores it as `DATA_DIR/avatars/<userId>` through `attachmentStore.ts` (ADR-0012). The user row keeps its MIME type and when it changed. `/avatars/[id]` serves it behind the session, cached for good under a `?v=<timestamp>` URL. An unchanged picture keeps its version. Without a claim the stored picture is removed. A failed fetch keeps the old picture and never blocks the login. A deleted user's picture is hidden but stays on disk, so restoring the user brings it back.

## Consequences

- Good: members manage their picture in one place; no upload UI here.
- Good: no new CSP origin; avatars load even while Pocket ID is down.
- Bad: a new picture shows only after the member's next login.
- Bad: Pocket ID generates an initials picture for users without an upload, so the app's own initials fallback rarely shows.
