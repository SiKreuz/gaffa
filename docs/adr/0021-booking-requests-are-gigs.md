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

We add `requested` to `GigStatus`, before `pending`, which is relabelled "Angebot"/"Offer". The value name is final, because the Prisma planner cannot remove enum values. How a request ended is a separate enum column (`requestOutcome`: `venueDeclined`, `noAnswer`, `withdrawn`) next to the free-text `closeReason`. A gig is a request when `requestedAt` is set; `requestedById`, `followUpOn`, `venueAcceptedAt` (set when the venue said yes) and `venueToldAt` (set once the venue has been told that a withdrawn request is off) sit next to it on `Gig`. A declined gig reopens to `requested` only when `requestedAt` is set and `venueAcceptedAt` is empty; an offer the venue had already accepted reopens to `pending`, like any declined offer. Reopening keeps `venueAcceptedAt`.

When the venue says yes, the request becomes an offer (`pending`, with an answer-by date from the settings) or, when everyone already said yes, `confirmed`. Saying yes, or confirming an offer, offers to withdraw the other open options on the same date (ticked by default only when the gig gets confirmed: an offer leaves the band's decision open); they close as declined with the outcome `withdrawn`, and each leaves a task to tell its venue. Only the venue's yes confirms a request; the generic confirm refuses one.

Following up moves `followUpOn` 7 days on, capped at the gig date; when that leaves nothing before the gig, `followUpOn` is cleared. A request whose date passes without an answer stays on `/booking` in its own group until someone closes it.

A request is the band's own planning, so it stays out of everything that faces outward or assumes a gig will happen: the iCal feed, Discord posts (declining or withdrawing a request the band was never offered posts no notice either; the request post goes out once the venue's yes makes it an offer), the "next gig", tour routing, the checklist overview and crew, who never see one. Inside the app it sits next to the other gigs: the calendar and the gig list show it faded, with its status. Band members can still say whether they could play ("Wer kann?"). `/booking` is the editors' working view and is linked only for them; viewers may still open it.

## Consequences

- Good: income estimate, travel cost, RSVPs, contacts and attachments work for requests without new code.
- Good: the venue's yes is a status change, not a conversion.
- Bad: every switch over `GigStatus` must decide what a request means; each touch point is pinned by a test.
- Bad: the gig table also holds the options that never happen.
