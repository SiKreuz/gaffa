---
date: 2027-01-02
supersedes:
superseded-by:
paths:
  [
    "src/lib/tech/**",
    "src/lib/finance/split.ts",
    "src/lib/finance/server/engineerShare.service.ts",
    "src/lib/gig/server/mixedGigs.ts",
    "src/lib/server/gate.ts",
    "prisma/contract.prisma",
  ]
---

# A gig may have several sound engineers, and crew may answer open offers

## Context

A gig holds one sound engineer and one fixed amount for them, both as columns on the gig. Sometimes two people mix. Booking also has to ask engineers one by one who is free, because crew see a gig only once they are picked for it (#105).

## Options

For who mixes:

- **A join table with the fixed amount on it** (`GigEngineer`: gig, user, optional share): any number of people, and each amount sits next to the person it was agreed with.
- **A second pair of columns on the gig**: no new table, but every rule exists twice and a third person needs another pair.

For who is free:

- **Crew answers in their own table**: unpicked people never mix with the band's answers.
- **Crew answers as `GigRsvp` rows**: no new table, but every yes there counts as coming, so an unpicked engineer would end up in the headcount and the travel cost.

## Decision

We choose the join table and a separate table for crew answers.

- **Engineers:** a `GigEngineer` row means this person mixes this gig. Each engineer gets their own share unit and their own minimum, or their own fixed amount; there is no setting to divide one share between them. "House engineer" stays a flag on the gig and excludes them all. Taking one engineer off a gig frees only that person's seat, sleeping spot and fixed amount. They add no new entries on it, but may still change, delete or add a receipt to their own unchecked ones until the gig is settled, because they still get that money back. When two people who mix the same gig are merged, one row stays: the account's fixed amount wins, otherwise the other's is kept.
- **Open offers:** crew may also read a reduced view of a gig they don't mix while it is an open offer: an offer, or an upcoming confirmed gig, with neither a sound engineer nor a house engineer. An engineer who was removed doesn't count as picked, so such an upcoming gig is an open offer again. When booking accepts several festival days, the further days copy the venue's engineer but not picked people, because being free on one day doesn't mean being free on the others; those days are offered to all crew. The view shows what they need to answer, including whether the gig is confirmed yet and the expected pay: one forecast amount worked out from the plan, and nothing else of the money. It leaves out the contacts, files and books, and it allows nothing but that answer. Requests stay hidden. Once someone is picked, everyone else loses the view. The person picked keeps seeing the estimate until the gig is over, or their own fixed amount once finance sets one, and not the band's per-person figure, which is easily mistaken for their pay.
- **Answers:** whether a crew member is available is stored apart from the band's RSVPs and changes no headcount, travel cost or split. It belongs to a day: when the gig moves to another date the crew answers are cleared and everyone is asked again, while picked people stay picked and members' answers stay. Any crew account may post an answer and the service decides, so someone whose offer has closed in the meantime reads that instead of a 404, and an unknown gig gets the same reply. Being picked is the `GigEngineer` row and is not stored a second time.

This replaces parts of two decisions; the rest of both stays in force:

- ADR-0036: the sentences that store one fixed amount on the gig (`Gig.engineerShare`) and clear it whenever the gig's engineer changes. The amount now belongs to one engineer of the gig and goes only when that person comes off it.
- ADR-0055: "A gig has one sound engineer", now any number, and "Crew reach only the gigs they mix" with the 404 for any other gig, which gets the open offers as its one exception. In "no answers, rehearsals or reminders", no answers now means no RSVP. What crew never receive, other people's shares above all, also holds between two engineers of the same gig: another engineer's fixed amount is never listed. It can still be worked out from the profit, the band cut and one's own share, which is accepted.

## Consequences

- Good: two engineers need no workaround, and the split, the seats and the beds treat each of them like the single one before.
- Good: booking sees who is free before picking, and answers alone change no figures.
- Bad: every "is this the sound engineer" check is a lookup in a list.
- Bad: two automatic engineers cost the members two full shares and two minimums. Finance has to fix amounts when the band agreed on less.
- Bad: crew access has two levels, so the hook has to tell an open offer from a mixed gig on every request.
