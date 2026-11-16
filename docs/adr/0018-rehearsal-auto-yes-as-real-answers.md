---
status: accepted
date: 2026-11-16
supersedes:
superseded-by:
paths: ["src/lib/rehearsal/server/**", "prisma/contract.prisma"]
---

# Auto-yes for a rehearsal series is stored as real answers

## Context

Members who come to every rehearsal of a weekly series want to stop answering each date by hand. Series rows are filled 84 days ahead (ADR-0011), and RSVPs, the open count, "answer all open", the iCal feed and the Discord reminders all read `RehearsalRsvp` rows.

## Options

- **Derive the answer at read time**: a member's switch counts as "yes" wherever there is no RSVP row. Every reader (roster, feed, reminders, open count) has to know about it.
- **Write a real RSVP when a row is created**: the switch is a preference per member and series, and the top-up writes "yes" for each subscriber next to each new row.

## Decision

We store the switch in `rehearsal_series_auto_yes` (series × user) and turn it into real "yes" answers.

- Switching on answers the series' upcoming, non-cancelled dates the member has left open. Answers already given, "no" included, stay.
- Every row the series fill creates (create, edit, top-up) gets "yes" from each subscriber.
- Switching off only stops future answers; answers already written stay.
- A weekday change copies the switches to the new series.

## Consequences

- Good: every reader stays row-based and unchanged; a single date can still be declined.
- Good: an auto answer looks like any other, so the roster, the feed and the reminders need no special case.
- Bad: switching off does not take back answers already written; a member who stops coming has to decline those dates.
- Bad: an auto answer can't be told apart from a hand-given one afterwards.
