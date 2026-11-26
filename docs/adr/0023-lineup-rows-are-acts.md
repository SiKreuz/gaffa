---
status: superseded
date: 2026-11-26
supersedes: ADR-0022
superseded-by: ADR-0024
paths:
  [
    "prisma/contract.prisma",
    "src/lib/act/**",
    "src/lib/contact/**",
    "src/lib/booking/**",
    "src/lib/gig/**",
    "src/routes/acts/**",
  ]
---

# Line-up rows are acts

## Context

ADR-0022 added `Act` for support requests and let a line-up row link to an act only when its free-text name matched one. A row kept its own name, link and contact, so the same band lived twice: on its page with contacts, and as loose text on each gig. Renaming a band or fixing its link did not reach the line-ups, and a typo silently broke the link to the band's page.

## Options

- **Every line-up row points to an act; a new name creates the act**: one record per band, typing stays as quick as before.
- **Every row points to an act, picked from a select**: the same model, but a new support band needs a detour to `/acts`.
- **Keep free text and only link better**: no migration, but the duplication stays.

## Decision

Everything ADR-0022 decided stays, except the line-up:

- `Act` (`acts`) has name, city, link and notes; names are unique (compared without case or accents). A `Contact` belongs to a venue or to an act, never both.
- `Gig.headlinerId` names the act the band supports, kept only while the gig's type is `support`. A gig's selectable contacts are its venue's plus its headliner's; changing either replaces only that owner's links.
- Who was asked is stored once as `Gig.requestTo` (`venue` or `act`) and never changes. A request to a band is a `support` gig with that act as headliner, the venue optional, titled `Support <band>` unless named. The stored names `venueDeclined`, `venueAcceptedAt` and `venueToldAt` stay.
- New: `SupportAct.actId` is required. A line-up row holds only the act, its stage time and whether it shares our backline; name and link come from the act, contacts live on the act. Saving the line-up looks each typed name up among the acts and creates the act when none matches. Deleting an act removes its line-up rows; the act page lists a gig once even when the act plays twice. The migration created acts for the existing names (matched without case and, for common Latin letters, without accents, like the app), moved row links to acts without one and appended row contacts to the act's notes.

## Consequences

- Good: a band is edited in one place, and every line-up row links to its page.
- Good: an act's page lists every gig it played with us, without relying on matching names.
- Bad: a typo in a line-up creates a stray band, to be fixed or deleted on `/acts`.
- Bad: deleting a band also takes it out of past line-ups.
- Bad (from ADR-0022): `venue…` column and enum names also cover bands, and every place that reads a contact's owner handles two cases.
