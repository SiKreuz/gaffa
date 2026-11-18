---
status: accepted
date: 2026-11-18
supersedes:
superseded-by:
paths:
  [
    "src/lib/user/**",
    "src/hooks.server.ts",
    "src/lib/tech/**",
    "src/routes/gigs/[id]/**",
    "prisma/contract.prisma",
  ]
---

# Crew is a role scoped to the gigs a person mixes

## Context

The band's sound engineer should sign in: see the gigs they mix, take a sleeping spot and a car seat, and nothing else (no money, no band-only pages). Until now the sound engineer was a row in a separate `SoundEngineer` list with name, phone and email, chosen per gig, without a login. ADR-0008 keeps roles in the app and decides access centrally by action; none of the three roles limits what someone may read.

## Options

- **A fourth role `crew`, and the gig's sound engineer is a user with that role**: one list of people; access follows the assignment.
- **A `kind` flag (member or crew) next to the role**: two axes, but crew never needs editor rights, so the second axis buys nothing.
- **Keep the `SoundEngineer` list and link an optional user to it**: keeps phone numbers and engineers without a login, at the cost of two lists to keep in sync.

## Decision

We add the role `crew` and drop the `SoundEngineer` table: `Gig.soundEngineerId` points to a `User`, and the Tech section offers the users with role `crew`. One sound engineer per gig, as before; "house engineer" stays a flag. A crew user reaches only the gigs where they are the sound engineer, never money, and does not count as a band member (RSVPs, rehearsals, reminders). The migration clears existing assignments, and the phone number is dropped.

## Consequences

- Good: the person who mixes is the person who signs in; no second list to maintain.
- Good: role changes on `/users` take effect immediately, like every other role (ADR-0008).
- Bad: access now depends on data (the assignment), not only on the role, so the hook must look up the gig for crew requests.
- Bad: an engineer without a Pocket ID login can no longer be named on a gig; such gigs use the notes or "house engineer".
- Bad: a new crew member signs in as `viewer` first and sees everything until an admin switches the role.
