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

A booking request to a festival (`requestTo: festival`) has no day yet. It is one gig of type `festival` with the festival, its site and contacts, titled "Name Year", whose `date` is the festival's first day and whose `openUntil` is its last. `date` stays a real day, so sorting and every date calculation keep working; rules that ask whether a request is still open or already past use `lastDay()` (`openUntil ?? date`). The request counts as on every festival day for overlaps and the calendar, follows the festival when its days change, and is refused once the festival is over. When the festival says yes, the editor ticks the offered days: the request takes the first one (its `openUntil` cleared), and each further day becomes a copy with the same festival, deal, contacts and acceptance, so every day is its own offer with its own answers, answer-by date and Discord post. Withdrawing other options works per chosen day, and confirming one festival day also offers the festival's other open days for withdrawal.

## Consequences

- Good: the year is part of every label, so last year's entry is never picked by mistake.
- Good: the festival's days are known before the band knows its day, so a request needs no made-up date.
- Bad: every rule that compares a request's date with today must use `lastDay()`.
- Bad: next year's entry repeats name, site and contacts; a "next year" copy is a separate step.
- Bad: a series has no page of its own; past years are found by name in the list.
