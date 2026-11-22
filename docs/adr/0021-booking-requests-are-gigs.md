---
status: proposed
date: 2026-11-20
supersedes:
superseded-by:
paths:
  [
    "prisma/contract.prisma",
    "src/lib/enums.ts",
    "src/lib/gig/**",
    "src/lib/booking/**",
    "src/lib/discord/**",
    "src/lib/tour/**",
  ]
---

# Booking requests are gigs in a `requested` status

## Context

Editors want to log a gig the moment they ask a venue for a date, so the band sees every option being chased next to the confirmed gigs and nobody forgets to follow up. A request needs what a gig already has: venue, date, deal, income estimate, travel cost and the band's availability. Until now the earliest status was `pending` ("Anfrage"), which means the venue offered the gig and the band decides.

## Options

- **A new, earlier `GigStatus` value `requested`**: a request is a gig; the venue's yes moves it to `pending`, or straight to `confirmed`.
- **A separate `BookingRequest` entity, converted into a gig on a yes**: clean separation, but venue, deal, travel and RSVPs would be built twice and copied on conversion.
- **A flag on a `pending` gig**: no new status, but every place that reads `pending` as "the band decides" would have to check the flag.

## Decision

We add `requested` to `GigStatus`, before `pending`, which is relabelled "Angebot"/"Offer". The value name is final, because the Prisma planner cannot remove enum values. How a request ended is a separate enum column (`requestOutcome`: `venueDeclined`, `noAnswer`, `withdrawn`) next to the free-text `closeReason`, and a declined request reopens to `requested`. A gig is a request when `requestedAt` is set; `requestedById`, `followUpOn` and `venueToldAt` (set once the venue has been told that a withdrawn request is off) sit next to it on `Gig`.

A request is the band's own planning, so it stays out of everything that faces outward or assumes a gig will happen: the iCal feed, Discord posts (declining a request the band was never offered posts no notice either), the "next gig", tour routing, the checklist overview and crew, who never see one. The app calendar shows it faded, and the gig list only under its own "Angefragt" filter. Band members can still say whether they could play ("Wer kann?").

## Consequences

- Good: income estimate, travel cost, RSVPs, contacts and attachments work for requests without new code.
- Good: the venue's yes is a status change, not a conversion.
- Bad: every switch over `GigStatus` must decide what a request means; each touch point is pinned by a test.
- Bad: the gig table also holds the options that never happen.
