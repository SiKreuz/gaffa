---
status: accepted
date: 2026-11-28
supersedes:
superseded-by:
paths: ["src/lib/user/**", "src/lib/tech/**", "src/routes/users/**", "prisma/contract.prisma"]
---

# Sound engineers without an account are crew users without a login

## Context

A gig's sound engineer is a user with the `crew` role (ADR-0020), and users only came into being through a Pocket ID login. A sound engineer who mixes a single gig should not have to sign up first. If they sign up later, what the band set up for them (gigs, car seat, sleeping spot) should carry over to the new account.

## Options

- **A crew user without a login** (`User.subject` empty), created from the Tech section and merged into the account later by an admin.
- **A contact as sound engineer**: a second reference on the gig, but car seats, sleeping spots and the travel headcount only know users.
- **Invite through Pocket ID**: still asks the engineer to sign up.

## Decision

We choose a crew user without a login. Editors create one from the sound engineer picker (ADR-0024). A row without a subject matches no login, so it grants no access. It always keeps the Crew role, and the account delete and restore on `/users` don't apply to it.

When the person signs in later, an admin merges the entry into the new account on `/users`: the gigs, car seats and sleeping spots move over (where the account already has a seat or spot on that gig, the account's stays), a viewer account becomes crew while an editor or admin keeps their role, and the entry is deleted. The merge is never automatic, not by email and not by name (ADR-0008). An entry that is no longer needed is removed for good, which frees its gigs, seats and spots.

## Consequences

- Good: everything that works for crew (seats, spots, travel cost, daysheet) works for them unchanged.
- Good: no access is granted without a Pocket ID login and an admin's decision.
- Bad: `User.subject` is nullable, so code that needs a login must not assume one.
- Bad: the merge moves rows of other domains and has to grow when a new table points at a crew user.
