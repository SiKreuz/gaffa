---
status: superseded
date: 2026-11-22
supersedes:
superseded-by: ADR-0023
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

# Support requests go to an act, which owns its contacts

## Context

Booking requests (ADR-0021) assume the band asks a venue. The band also asks other bands whether it may open for them. There the counterpart is a band with its own contact, the venue is often unknown when the request goes out, and on the gig page the band is the support, not the headliner. Contacts could only belong to a venue.

## Options

- **An `Act` entity (another band) that owns contacts; a gig points at its headliner**: one place per band, reusable for the lineup and for the history of shared gigs.
- **Free text on the gig ("support for …") plus a contact without an owner**: no new table, but no place to keep a band's contacts across gigs and no history.
- **Store the band as a venue**: no schema change, but venues carry an address, a capacity and routing, and the real venue would have no slot.
- **Derive who was asked from the gig's headliner**: no extra column, but a venue request that later gets a headliner would read as a band request, and removing the headliner or deleting the act would turn a band request into a venue request.

## Decision

We add `Act` (`acts`) with name, city, link and notes. A `Contact` belongs to a venue or to an act (`venueId` or `actId`, exactly one). `Gig.headlinerId` names the act the band supports; it is kept only while the gig's type is `support`. `SupportAct.actId` optionally links a lineup row to an act, so an act's page lists the gigs in both directions.

Who was asked is stored on the gig when the request is created (`Gig.requestTo`: `venue` or `act`) and never changes afterwards; a request without it counts as a venue request. Texts, grouping and tasks read it, and name the headliner for a band request (the gig's title once the headliner is gone) and the venue otherwise. A request to a band is a gig with type `support`, the headliner set and the venue optional; without a typed name it is titled `Support <band>`, which reads the same in both UI languages. Everything in ADR-0021 (statuses, follow-up, the yes, withdrawing, tasks) applies unchanged; only the texts name the band instead of the venue. The stored names `venueDeclined`, `venueAcceptedAt` and `venueToldAt` stay, because the planner cannot remove enum values and a rename buys nothing.

A gig's selectable contacts are those of its venue plus those of its headliner. Changing the venue replaces only the venue's contact links, changing the headliner only the act's.

## Consequences

- Good: the whole request flow is reused; a band request needs no second status machine.
- Good: a band's contacts and the shared gigs live in one place.
- Bad: `venue…` column and enum names now also cover bands.
- Bad: every place that reads a contact's owner handles two cases.
- Bad: a band request whose headliner is removed keeps its band wording but loses the band's contacts.
