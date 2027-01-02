---
date: 2027-01-02
supersedes: ADR-0020
superseded-by:
paths:
  [
    "src/lib/user/**",
    "src/hooks.server.ts",
    "src/lib/server/gate.ts",
    "src/lib/gig/crewGig.types.ts",
    "src/lib/gig/server/crewGig.service.ts",
    "src/lib/finance/crewSettlement*",
    "src/lib/finance/server/crewSettlement.service.ts",
    "src/routes/gigs/[id]/**",
  ]
---

# Crew see the gigs they mix in full, money included

## Context

ADR-0020 gave the sound engineer a login that reaches only the gigs they mix, and never money. Since then they submit receipts, see their own share and write invoices for it (ADR-0032, ADR-0041), without seeing what that share is worked out from. They also miss the gig's and the venue's notes and who is coming, and ask the band for all of it.

## Options

- **Keep "never money"**: nothing to guard, but nobody outside the band can check the amount they invoice.
- **A setting per person or per gig**: the band decides each time, at the price of one more thing to set and explain, and two crew views to keep right.
- **Every crew account sees the gigs they mix in full, read-only**: one rule, and what stays hidden is other people's money and papers.

## Decision

We choose the last option. On a gig they mix, crew read its and the venue's notes, the festival, every member's answer, the deal, and planned against actual per line. Once the gig, or the last confirmed gig of its tour, is over, they also see the profit, the band cut and how their own share comes about; a preview worked out from the first few entries would be taken for their pay. A gig on a tour shows the tour's totals and their share of them, without naming the gigs they don't mix.

Crew never receive other people's shares, who paid or what was noted on an entry that isn't theirs, other people's receipts and invoices, contract and invoice files, or what a car consumes or costs. The server works the figures out and sends only results, so nothing hidden sits in the page data. The day sheet and the setlist carry neither notes nor money, for the band as well, because they get printed and handed around.

From ADR-0020 these points still hold:

- The gig's sound engineer is a user, not an entry in a separate list, and the person who mixes is the person who signs in. Crew is a flag apart from the band roles (ADR-0033), and an engineer may have no login (ADR-0027). A gig has one sound engineer; "house engineer" stays a flag.
- Crew reach only the gigs they mix. The hook looks the gig up on every request and answers 404 for any other gig and for a request. They lack the `band` action, so booking, the band's finances and every other band page stay closed.
- Crew don't count as band members: no answers, rehearsals or reminders.

This replaces the sentences in ADR-0032 and ADR-0041 that crew see nothing of the books but their own entries and see no split. Submitting receipts and invoicing shares stay as decided there.

## Consequences

- Good: engineers can check what they invoice without asking.
- Good: one view for every crew account, and the forms say that the engineer can read a note.
- Bad: notes written before this were not meant for crew, so bands have to look through them when upgrading.
- Bad: from the profit, the band cut and the number of share units an engineer can roughly work out what each member gets. Others' shares are left out of the list, not kept secret.
- Bad: every field added to a gig section may reach crew. Tests pin what the crew page receives.
