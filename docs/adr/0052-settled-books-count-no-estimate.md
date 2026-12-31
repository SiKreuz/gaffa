---
status: proposed
date: 2026-12-31
supersedes:
superseded-by:
paths:
  [
    "src/lib/finance/year.ts",
    "src/lib/finance/yearCsv.ts",
    "src/lib/finance/settlements.ts",
    "src/lib/finance/tourBooks.ts",
  ]
---

# Settled books count no estimate

## Context

ADR-0032 counts a gig without entries with its estimate in the year, whether or not it is settled. A gig or tour without entries can now be settled, which says that no money flowed, and settling locks the books. An unpaid gig with a planned fee of 500 € would then stay in the year's result and the CSV for the tax advisor with 500 €, and no entry could correct it. This replaces that one rule of ADR-0032; the rest stands.

## Options

- **Keep the estimate**: labelled as estimated, but it contradicts a settlement that split 0 €.
- **Refuse to settle a gig with a plan and no entries**: an unpaid gig would need its deal rewritten first.
- **Count settled books as they are**: the estimate only stands in for books that are still open.

## Decision

Once a gig or its tour is settled, only its entries count, and none means 0. This holds for the year result, the CSV, the settlements list and the tour page, and also for a tour's planned travel. The plan stays visible next to it, so the difference shows what never came in.

## Consequences

- Good: the year agrees with what was settled, and "estimated" only covers open books.
- Bad: settling a gig whose fee was forgotten drops it from the result until someone reopens the settlement and books it.
- Bad: tours settled earlier with a gig that had no entries lose that gig's estimate, and their unbooked travel, from their year's result.
