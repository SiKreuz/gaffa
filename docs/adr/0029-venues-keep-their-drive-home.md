---
status: accepted
date: 2026-11-28
supersedes:
superseded-by:
paths:
  [
    "src/lib/travel/server/routing.service.ts",
    "src/lib/travel/server/autoRoute.ts",
    "src/lib/venue/server/venue.service.ts",
    "src/lib/settings/server/settings.service.ts",
    "src/routes/venues/**",
    "prisma/contract.prisma",
  ]
---

# Venues keep their drive from and to home

## Context

Since ADR-0028 a save waits a few seconds for the route sweep. Coordinates were already stored on the venue and in the settings, but every gig asked OSRM again for the same drive from the rehearsal room to a venue it had played before, and a brand-new venue made the first gig save wait on the geocoder (one request per second) as well.

## Options

- **Store the drive on the venue when first needed**: one OSRM call per venue and direction, reused by every later gig there.
- **Pre-calculate for every venue**: routes venues that are never played again, and all of them whenever the home address moves.
- **Store every pair of places**: also covers tour legs between venues, but those are rare and pairwise; a new table for little gain.

## Decision

We store the drive on the venue the first time it's needed: `fromHomeKm`/`fromHomeMin` (home → venue) and `toHomeKm`/`toHomeMin` (venue → home). A route from home and the drive home after the last tour stop read them before calling OSRM; tour legs between two venues still go to OSRM each time. A result is stored only while the venue and the home still have the coordinates it was calculated from, checked in the writing transaction. Moving a venue clears its drives with its coordinates; moving the home address clears every venue's drives in the same transaction. Creating a venue, or moving one, queues a background preparation (geocode plus both drives) on the route queue without making the action wait, so the first gig there usually finds everything ready.

## Consequences

- Good: a gig at a known venue routes without any network call; a new venue is usually prepared before its first gig is saved.
- Good: the home address moving costs nothing until a venue is needed again.
- Bad: every new venue costs one geocode and two OSRM calls, even if no gig is ever played there.
- Bad: a drive stays as calculated; changed roads show only after the venue or the home address moves.
