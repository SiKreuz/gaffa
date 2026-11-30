---
status: accepted
date: 2026-11-30
supersedes: ADR-0008
superseded-by:
paths:
  [
    "src/hooks.server.ts",
    "src/lib/user/**",
    "src/routes/users/**",
    "src/routes/auth/**",
    "prisma/contract.prisma",
  ]
---

# Band roles combine; crew stays apart; the first admin is pinned by OIDC subject

## Context

ADR-0008 gave each user one of three roles, and `editor` could change everything from cars to settling. The band wants to hand out the jobs people actually do (logistics, booking, money) without giving each of them everything else (#445). One person may hold several jobs. The rest of ADR-0008 holds: roles live in the app, the hook decides, and `ADMIN_SUBJECT` pins the first admin.

## Options

- **A JSON list of band roles plus a crew flag on `User`**: matches `Contact.roles`; the set is small and fixed, and member lists filter only on the flag.
- **A `UserRole` join table**: foreign-key and enum checks in the database, but an extra table and include for a four-value set never queried by its contents.
- **More single roles for every combination**: no schema change, but the roles multiply.

## Decision

A member is a viewer and may also hold any of `logistics`, `booking`, `finance` and `admin`, stored as a JSON list in `User.roles`. Crew is `User.crew`, and a crew user holds no band roles. A user's rights are the union of their roles' actions in `src/lib/user/permissions.ts`:

- `logistics` covers cars, a gig's or tour's travel, placing anyone in a seat or sleeping spot, and fuel prices.
- `booking` includes logistics. It also edits gigs and everything around them, answers for other members on gigs, and manages band documents.
- `finance` keeps the books: anyone's entries, settling, recalculating a frozen estimate, and payouts.
- `admin` covers everything, including the other settings and users.

Code checks actions, never role names. `ADMIN_SUBJECT` adds `admin` on login and keeps the other roles. Merging a sound engineer without an account into a plain member makes that member crew; a member holding any band role keeps their roles (ADR-0027). The migration gives every former editor logistics, booking and finance.

## Consequences

- Good: each person gets exactly their job, and nobody lost a right in the migration.
- Good: a new role is a row in one table plus its routes in `requiredAction()`.
- Bad: the database does not check the stored role names; the mapper's Zod parse does.
- Bad: booking no longer keeps the books, so a booker who also handles money needs finance as well.
