---
status: superseded
date: 2026-11-04
supersedes: ADR-0003
superseded-by: ADR-0033
paths: ["src/hooks.server.ts", "src/lib/user/**", "src/routes/users/**", "src/routes/auth/**"]
---

# Roles live in the app; the first admin is pinned by OIDC subject

## Context

ADR-0003 kept roles in the app and promoted the user whose email matched `ADMIN_EMAIL`. The email claim is unverified and users can change it in Pocket ID, so any member could make themselves admin by setting that address and logging in again (#152). Roles in the app and the central check in the hook stay as they were.

## Options

- **Match the OIDC subject (`ADMIN_SUBJECT`)**: the Pocket ID user id never changes and the user cannot edit it.
- **Keep the email, require `email_verified` and promote only while no admin exists**: no config change, but more logic, and it still trusts Pocket ID's email handling.

## Decision

Three roles (`admin`, `editor`, `viewer`) are stored in the app. New users start as `viewer`; the user whose OIDC `sub` equals `ADMIN_SUBJECT` is promoted to `admin` on login and never demoted. The email never grants a role. `requiredAction()` in `src/lib/user/permissions.ts` decides centrally in the hook which permission a request needs: every non-GET needs `edit`, `/users` needs `manageUsers`. Components only hide editing UI with `allowed()`; they do not enforce anything.

## Consequences

- Good: changing an email in Pocket ID can no longer grant a role.
- Good: role changes apply immediately, and no form action can skip the check.
- Bad: setting up the admin means copying the Pocket ID user id instead of typing an address.
- Bad: inviting happens in Pocket ID while roles are set in GigOrga, so user management is split across two places.
