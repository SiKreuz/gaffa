---
status: superseded
date: 2026-11-30
supersedes:
superseded-by: ADR-0035
paths:
  [
    "src/lib/oauth/**",
    "src/lib/mcp/**",
    "src/lib/server/csrf.ts",
    "src/routes/mcp/+server.ts",
    "src/routes/oauth/**",
    "src/routes/.well-known/**",
    "src/routes/connections/**",
    "plugins/gaffa/**",
    ".claude-plugin/**",
  ]
---

# Claude reaches Gaffa through an MCP endpoint secured by Gaffa's own OAuth

## Context

Entering years of past gigs, venues, bands, contacts, festivals, line-ups, who played and the money through the forms is slow. With an MCP server, Claude can enter it from notes or spreadsheets in conversation. claude.ai, the Desktop and mobile apps only connect to a remote MCP server through OAuth (authorization code with PKCE, client registered dynamically). Claude Code accepts the same flow. Anything Claude writes must pass the same validation and permissions as the forms.

## Options

- **Local stdio server on the host**: no network surface, but works only where the database lives and never from the Claude apps.
- **Personal access tokens as a Bearer header**: simple, but the Claude apps can't send a custom header.
- **Pocket ID as the authorization server**: no OAuth code of our own, but depends on Pocket ID supporting dynamic registration and audience-bound tokens, and Pocket ID decides only who may log in, not what (ADR-0002, ADR-0033).
- **Gaffa as its own authorization server for `/mcp`**: a small OAuth 2.1 server (RFC 8414/9728 metadata, RFC 7591 registration, PKCE S256, rotating refresh tokens) whose consent page sits behind the normal Pocket ID login.

## Decision

We choose Gaffa as its own authorization server. `/mcp` is a stateless streamable-HTTP MCP endpoint built with the official SDK (`@modelcontextprotocol/server`, v2), one server instance per request. It accepts only a Bearer access token, never the session cookie, and acts as the user who allowed it, with that user's current roles. Crew can't connect. Only redirect URIs of Claude (`claude.ai`, `claude.com`) and loopback addresses (Claude Code) can register, so a stranger can't send a member a consent link that ends on their own server. Tokens and codes are stored only as SHA-256 hashes. Access tokens last an hour; refresh tokens rotate on every use, and reusing a spent one revokes the connection (a retry within 30 seconds only fails). Each person sees and disconnects their connections on `/connections`.

Each tool checks the same permission action as its form and parses its input through the domain's input schema, so the rules hold unchanged. Tools read, create and update venues, bands, contacts, festivals, tours, gigs (basics, deal, line-up), answers and ledger entries. They never delete, settle, upload files or touch users and settings. Writes through MCP post nothing to Discord.

SvelteKit's origin check would refuse the token requests from Claude's servers, which carry no `Origin`, and can only be switched off globally. The hook runs the same check instead (`isCrossSiteForm()`), exempting only `/oauth/token` and `/oauth/revoke`, which authenticate by code and PKCE or by refresh token, never by cookie.

## Consequences

- Good: bulk entry from any Claude app, through the same services, schemas and permissions as the forms.
- Good: connecting needs no token handling: paste the URL, sign in, click "Allow".
- Bad: Gaffa now runs OAuth code: four JSON/form `+server.ts` endpoints that accept non-GET requests (`/mcp`, `/oauth/register`, `/oauth/token`, `/oauth/revoke`), where all others are GET-only.
- Bad: dynamic registration is open by design; it is rate-limited, and clients never used are pruned daily.
- Bad: the origin check is ours to keep in line with SvelteKit's.
- Bad: the instance must be reachable from Anthropic's servers for the Claude apps (Claude Code alone works on a private network).
