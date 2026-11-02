---
status: accepted
date: 2026-10-24
supersedes:
superseded-by:
paths:
  [
    "src/hooks.server.ts",
    "src/lib/server/oidc.ts",
    "src/lib/user/**",
    "src/routes/login/**",
    "src/routes/auth/**",
  ]
---

# Pocket ID for identity, sessions in SQLite

## Context

Recorded retroactively from #2. GigOrga sat behind basic auth at the reverse proxy, with one shared login. Every band member needs their own login, and the app should not handle passwords itself.

## Options

- **Basic auth at the proxy**: no per-member identity.
- **Own password login**: GigOrga would store and protect passwords and handle resets.
- **Self-hosted Pocket ID (OIDC, passkeys)**: the app is a plain OIDC client.

## Decision

Identity comes from a self-hosted Pocket ID, deployed separately and not part of this repo, not even for development. GigOrga is an OIDC client (`openid-client`, auth code flow with PKCE, state and nonce, ID token verified against the JWKS). Pocket ID decides who may use the app at all: signups are disabled, members are invited, and the client is restricted to the group `myband`.

Sessions live in SQLite. The cookie holds a random 32-byte token and only its SHA-256 hash is stored. Sessions last 30 days and slide forward past half their lifetime.

## Consequences

- Good: passkeys and no password handling in the app. Access is managed in one place.
- Good: a leaked database does not expose usable session tokens.
- Bad: local development and manual auth testing need a Pocket ID instance running somewhere.
