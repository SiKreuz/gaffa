---
status: superseded
date: 2026-10-24
supersedes:
superseded-by: ADR-0008
paths: ["src/hooks.server.ts", "src/lib/user/**", "src/routes/users/**"]
---

# Roles live in the app and are enforced in the hook

## Context

Recorded retroactively from #3. With per-member logins (ADR-0002), members need different rights: some only look at gigs, others edit them, and someone manages users.

## Options

- **Roles as Pocket ID groups**: needs an admin API key in the app and a sync, and role changes would only apply at the next login.
- **Roles in the app's database**: Pocket ID answers "who is this, and may they use GigOrga", the app answers "what may they do".
- **Checks in each form action**: easy to forget one.
- **One central check in the hook**: every request is mapped to a permission.

## Decision

Three roles (`admin`, `editor`, `viewer`) are stored in the app. New users start as `viewer`; the user matching `ADMIN_EMAIL` is promoted to `admin` on login and never demoted. `requiredAction()` in `src/lib/user/permissions.ts` decides centrally in the hook which permission a request needs: every non-GET needs `edit`, `/users` needs `manageUsers`. Components only hide editing UI with `allowed()`; they do not enforce anything.

## Consequences

- Good: role changes apply immediately, and no form action can skip the check.
- Good: no Pocket ID admin credentials in the app.
- Bad: inviting happens in Pocket ID while roles are set in GigOrga, so user management is split across two places.
- Bad: the rule "every non-GET needs `edit`" means a viewer cannot post anything, not even harmless personal settings, without a new exception in `requiredAction`.
