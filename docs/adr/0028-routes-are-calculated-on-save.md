---
status: accepted
date: 2026-11-28
supersedes:
superseded-by:
paths:
  [
    "src/lib/travel/server/**",
    "src/lib/gig/server/gigTour.service.ts",
    "src/routes/gigs/**",
    "src/routes/booking/**",
    "src/routes/venues/**",
    "src/routes/settings/**",
    "prisma/contract.prisma",
  ]
---

# Routes are calculated on save, without a button

## Context

A gig's route (km and minutes to the venue, on a tour from the previous stop, plus the drive home after the last stop) came from Nominatim + OSRM only when someone pressed "Route berechnen" on the gig or "Alle Routen berechnen" on the tour. Saves already cleared routes that went stale, so the app knew a route was missing but left it empty until someone clicked. Forgetting the click left travel costs incomplete.

## Options

- **Calculate in the save actions**: after a save commits, route every affected gig whose route is missing.
- **Calculate lazily in `load`**: fill missing routes when a page opens; every view waits on the route services, and a viewer's GET writes.
- **Keep the button**: no change; the click stays easy to forget.

## Decision

We calculate after the save actions. After a save commits, `updateRoutes()` queues one sweep, `refreshRoutes()`, which routes every upcoming gig that is requested, an offer or confirmed, has a venue, lacks its leg (or its drive home) and has no stored problem other than an unreachable service; a gig the save names is included even when its date has passed. Sweeps run one after another in the background, outside any transaction. The action waits for its sweep at most a few seconds, so the usual save shows the new route and a hanging service never holds the request. Geocoder calls are spaced one second apart (Nominatim's usage policy), and a sweep stops at the first unreachable service. A result is written only while the gig still has the venue it was calculated for. Saves of a gig's basics, travel, status and booking answers, a new gig or request, a deleted gig, a venue whose address moved and a moved home address all trigger a sweep; the last two first clear the routes of active upcoming gigs that start or end there. A failure never fails the save: its reason is stored in `Gig.routeError` (the `RouteProblem` enum) and shown in the travel section and on the tour. It is not retried until the route is cleared, which a change of venue, tour order or address does.

## Consequences

- Good: routes and travel costs are there without anyone thinking about them; both buttons and the `route` actions are gone.
- Good: because the sweep looks at all upcoming gigs, gigs saved before this change, festival day copies and stops in other tours fill in on the next save of anything.
- Good: the stored reason explains a missing route after a reload.
- Bad: a slow calculation lands after the page has reloaded; it shows on the next view.
- Bad: moving a venue or the home address replaces hand-entered distances of the affected upcoming gigs, and a cleared distance field is filled in again.
- Bad: a `RouteProblem` value cannot be removed from the enum without a data migration that clears it first.
