---
date: 2027-01-02
supersedes:
superseded-by:
paths:
  [
    "src/lib/user/server/leaving.service.ts",
    "src/lib/user/server/merge.service.ts",
    "src/lib/gig/server/rsvp.service.ts",
    "src/lib/finance/split.ts",
  ]
---

# Leaving frees only upcoming gigs

## Context

A removed account kept its car seats and sleeping spots, where nobody could see who held them, but dropped out of the split of gigs it had already mixed. A member who became crew lost their share the same way. Removing a sound engineer without an account cleared them from every gig (ADR-0027) together with their agreed share (ADR-0036), played gigs included. Whoever played or mixed has earned their share, whatever happens to the account later.

## Options

- **Hide people who left when reading**: no data changes, but every read, count and capacity check has to remember it, and a "yes" to a gig after they left still looks like they played.
- **Clear every gig**: simple, but it takes their share on gigs that aren't settled yet.
- **Clear gigs from today on, keep played ones**: one rule that follows what really happened.

## Decision

We choose the last option. When someone is removed or becomes crew, their answers, car seats and sleeping spots on gigs whose last day is today or later are deleted in the same transaction. Removing someone also clears them, and their agreed share, as the sound engineer of those gigs. Someone who becomes crew keeps the gigs they mix, with their seat and spot there. Played gigs stay as they are: whoever said yes or mixed counts in the split. A removed sound engineer is read only on gigs that were over when they were removed, so engineers removed before this rule don't come back on later gigs.

This also holds for sound engineers without an account. It replaces the sentences in ADR-0027 and ADR-0036 that free all gigs of a removed entry and clear its agreed share; the rest of both stays in force.

## Consequences

- Good: removed members, members who became crew and engineers with or without an account follow one rule.
- Good: capacity checks, headcounts and travel costs need no special case.
- Bad: restoring an account doesn't bring back its answers, places and mixing jobs on upcoming gigs.
- Bad: removing someone on the day of a gig counts as before the gig. If they play it anyway, the account has to be restored, or the role switched back, before finance can tick them or booking can assign them; an engineer without an account needs a new entry.
- Bad: the rule applies when someone leaves. Moving a played gig into the future later doesn't free their places on it.
- Bad: people who left before this rule keep their seats and spots until they are restored and removed once more.
