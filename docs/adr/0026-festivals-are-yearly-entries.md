---
status: accepted
date: 2026-11-27
supersedes:
superseded-by:
paths:
  [
    "prisma/contract.prisma",
    "src/lib/festival/**",
    "src/lib/gig/server/gigBasics.service.ts",
    "src/routes/festivals/**",
  ]
---

# Festivals are yearly entries with their own days

## Context

The band plays and asks for festivals, which a gig could only express as type `festival` plus a venue. A festival runs over several days, has its own booker and comes back every year with new dates, and booking requests to festivals (next step) need its days before a day is fixed. A venue has no dates, and an act is a band.

## Options

- **Festival as a venue with dates**: no new entity, but venues have no year, and the same site hosts several festivals.
- **One festival entity plus an edition per year**: models the series, but two pages and pickers for one thing the band thinks of as "Waldrock 2027".
- **One entry per festival and year**: name, first and last day, optional site; the year comes from the first day.

## Decision

A `Festival` is one entry per festival and year (`festivals`): name, `startDate`, `endDate` (ISO days, at most 14), an optional `venueId` for its site (set null when the venue goes), link and notes. The same name twice in one year is refused (`festivalNameTaken`, matched like act names); other years are separate entries. Everywhere it is shown as "Name Year" (`festivalLabel`), with its days as a range. Contacts are assigned to it through `FestivalContact` (ADR-0025). It is picked with `FestivalPicker`, whose create step asks for both days and saves through `/festivals?/quickCreate` (ADR-0024). A gig of type `festival` may name its festival (`Gig.festivalId`, cleared for any other type); it then takes the festival's contacts and, when it has no venue of its own, the festival's site.

## Consequences

- Good: the year is part of every label, so last year's entry is never picked by mistake.
- Good: the festival's days are known before the band knows its day, which open-date requests build on.
- Bad: next year's entry repeats name, site and contacts; a "next year" copy is a separate step.
- Bad: a series has no page of its own; past years are found by name in the list.
