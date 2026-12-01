---
status: accepted
date: 2026-12-01
supersedes:
superseded-by:
paths:
  [
    "src/lib/finance/split.ts",
    "src/lib/finance/server/engineerShare.service.ts",
    "src/lib/finance/server/settle.service.ts",
    "src/lib/tech/server/tech.service.ts",
    "prisma/contract.prisma",
  ]
---

# Finance may fix the sound engineer's share of a gig

## Context

ADR-0032 splits the profit by share units: the sound engineer gets one unit per gig mixed and at least `Settings.engineerMinimum`. Sometimes the band agrees on a specific amount with the engineer for one gig, and the rule can't express it. Correcting the stored shares after settling would contradict the frozen split.

## Options

- **A fixed amount per gig, stored on the gig**: `Gig.engineerShare`, used by the preview and by "Abrechnen".
- **An amount typed into the settle dialog**: nothing stored beforehand, so the preview can't show it.
- **A planned cost like the support fees**: it would also move the estimate, net and break-even, which is more than was asked.

## Decision

We choose the fixed amount on the gig. Finance sets or clears it in the Abrechnung's edit view; empty means automatic. If the engineer played, `split()` reserves it from the pool before anything else: no share unit and no minimum for that gig. The members share the rest, and what the pool can't cover is the band account's shortfall as before. On a tour, it adds to what the engineer gets from their other gigs. Setting it is refused once the gig or its tour is settled. It is cleared whenever the gig's engineer changes (to another person, a house engineer or nobody, also when a sound engineer without an account is removed), because the amount was agreed with that person. This happens even on settled books, whose shares are already stored. Merging that engineer into their account keeps it. It is not part of the estimate.

## Consequences

- Good: one agreed amount is honoured exactly, and the live preview shows it before settling.
- Good: the rest of ADR-0032 stays as it was. An unset share keeps the old split.
- Bad: one more input to the split. A fixed share above the pool creates a shortfall for the band without a warning beyond the existing one.
