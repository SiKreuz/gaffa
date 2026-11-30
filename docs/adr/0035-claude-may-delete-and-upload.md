---
status: accepted
date: 2026-11-30
supersedes: ADR-0034
superseded-by:
paths:
  [
    "src/lib/oauth/**",
    "src/lib/mcp/**",
    "src/lib/server/csrf.ts",
    "src/routes/mcp/**",
    "src/routes/oauth/**",
    "src/routes/.well-known/**",
    "src/routes/connections/**",
    "plugins/gaffa/**",
    ".claude-plugin/**",
  ]
---

# Claude reaches Gaffa through MCP and may delete and upload files

## Context

ADR-0034 let Claude read, create and change data through an MCP endpoint secured by Gaffa's own OAuth, but never delete or upload files. In practice, cleaning up after an import (a duplicate venue, a wrong ledger entry) and handing in receipts meant switching to the app for each record. Deleting through Claude is permanent: ledger entries have no soft delete, and a deleted gig takes its files with it. MCP has no way to send a file: inlined as base64, a 2 MB receipt photo costs about 700k tokens.

## Options

- **Keep ADR-0034**: no risk from deletes, but every cleanup and receipt stays a manual step.
- **Deletes and uploads as tools, files inlined as base64**: works from every Claude app, but only for files of about 100 KB.
- **Deletes as tools, uploads through a one-time upload URL**: a tool returns a short-lived URL, the client sends the file there with a plain HTTP `PUT`; any size up to the app's 25 MB, but only where Claude can run a command that reaches the instance (Claude Code).

## Decision

We keep everything ADR-0034 decided: Gaffa is its own authorization server, `/mcp` takes only a Bearer access token and acts as the user who allowed it with their current roles, crew can't connect, tokens and codes are stored only as SHA-256 hashes, refresh tokens rotate, and the hook runs the origin check itself (`isCrossSiteForm()`), exempting only `/oauth/token`, `/oauth/revoke` and the upload links below.

Tools now also delete and upload files, through the same services and permission actions as the forms. Each `delete_*` tool removes one record by id, is marked `destructiveHint` so the Claude apps ask before calling it, tells Claude to name the record and wait for the user's yes, and returns what it removed. An id that is already gone counts as done. Uploads (receipts, gig attachments, band documents) go through a one-time upload URL: the tool checks the permission and the target and returns `/mcp/uploads/<token>`, a URL valid for 15 minutes and one `PUT`; the token is random, kept only as its SHA-256 hash in the server's memory and bound to the user and the target, and the upload checks the permission again before it calls the form's service. The path is public to the hook and exempt from the origin check, like the token endpoints, because it trusts no cookie. Tools still never settle, change status, or touch users and settings (band documents, which booking edits, are not settings). Writes through MCP post nothing to Discord.

## Consequences

- Good: an import can be cleaned up and receipts handed in without leaving the conversation.
- Good: every delete and upload runs the same checks as the form: a gig or tour with ledger entries, a settled entry or books stay protected.
- Bad: a delete Claude was talked into is permanent; the confirmation in the Claude app is the only safeguard beyond the user's roles.
- Bad: `/mcp/uploads/<token>` is one more non-GET endpoint, authenticated by its token instead of a session or Bearer header.
- Bad: uploads work only from Claude Code (or another client that can run `curl` against the instance), not from the chat apps; upload URLs die with a server restart.
- Bad: an upload link is bound to the person, not the connection, so it stays usable for up to 15 minutes after they disconnect Claude.
- Bad, unchanged from ADR-0034: open dynamic registration, our own origin check, and the instance must be reachable from Anthropic's servers for the Claude apps.
