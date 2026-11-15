---
status: accepted
date: 2026-11-15
supersedes:
superseded-by:
paths: ["src/lib/rehearsal/**", "prisma/contract.prisma"]
---

# Rehearsal series: stored rule with rolling rows

## Context

A weekly rehearsal series was expanded once into rows, capped at 53 dates, and forgotten. The band wants a series without an end, like a repeating calendar event, and wants to change or drop one date or everything from a date on (#225). RSVPs, cancelling, "answer all open", the iCal feed, the calendar view and the Discord jobs all work on concrete `Rehearsal` rows.

## Options

- **Expand a recurrence rule at read time (RRULE + exceptions)**: no stored future rows, but every reader has to expand and merge exceptions, and RSVPs need a key for dates that have no row.
- **Store the rule and keep concrete rows filled a fixed horizon ahead**: readers stay row-based; a top-up keeps the window filled.

## Decision

We store the rule (`RehearsalSeries`) and keep its rows filled 84 days ahead.

- The top-up runs on series create and edit, in the `/rehearsals` load and once a day in the hourly timer. It is idempotent.
- It only inserts dates that have no row in the series yet, soft-deleted rows included (ADR-0009). A deleted date is a tombstone and never comes back.
- A row edited on its own is `detached`; series edits skip it.
- "This and all following" updates the rule and the following non-detached rows in place, keeping their RSVPs; earlier dates already exist as rows, so a new rule never reaches them. A weekday change instead splits the series at the date and replaces the following rows, so the old weekday's tombstones stay with the old series.
- Ending a series sets `until` to the day before and soft-deletes its rows from the date on.

## Consequences

- Good: RSVPs, cancel, answer-all, iCal, calendar view and Discord stay unchanged.
- Good: members can answer any date within the window; existing single rehearsals are untouched.
- Bad: dates beyond 84 days don't exist yet, so they can't be answered or seen in the feed.
- Bad: weekday changes leave a chain of series behind, and tombstones accumulate (one row per deleted date).
