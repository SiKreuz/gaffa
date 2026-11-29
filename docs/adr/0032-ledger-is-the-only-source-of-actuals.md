---
status: accepted
date: 2026-11-29
supersedes:
superseded-by:
paths:
  ["src/lib/finance/**", "src/lib/gig/server/frozenEstimate.service.ts", "prisma/contract.prisma"]
---

# The ledger is the only source of actuals

## Context

Every money figure used to be derived live from a gig's deal and travel fields, and nothing was stored. To compare a gig's plan with what really came in and went out (#6), and later to take members' receipts, pay them back and split the profit, the app needs actual money. The fee already exists as `Gig.fee` and as `invoiceStatus = paid`, tolls and buyout likewise, so a second place for "actual" invites double counting. A changed fuel price in the settings also moved the estimate of gigs played long ago.

## Options

- **"Actual" fields on the gig** next to the planned ones: simple for one gig, but receipts, tour and band costs need rows anyway, and the two sets drift.
- **A ledger of entries**: one row per amount received or paid, on a gig, later on a tour or on neither.
- **Real double-entry bookkeeping** (accounts, immutable journal, VAT): tax-grade, far more than a band needs.

## Decision

We keep a ledger (`LedgerEntry`, `src/lib/finance/`). The deal and travel fields are the plan; entries are reality; nothing but entries feeds "actual". A "take over from estimate" button copies a planned value into a new entry form and never links the two.

- An entry has a direction (`income`, `expense`), a category (`fee`, `merch`, `buyout`, `travel`, `lodging`, `catering`, `crew`, `gear`, `other`), a positive amount in euros with at most two decimals and at most 1,000,000, a date and a note. The sign comes from the direction. Sums are taken in integer cents.
- An entry counts toward the result as soon as it exists.
- Entries are single rows with their own ids, added, edited and deleted one at a time (not a list replaced wholesale), because receipts and reimbursement attach to single entries. They are deleted for real: the ledger is no journal, so no tombstone (ADR-0009 is for rows that must keep their identity).
- The estimate of a played gig is frozen once (`Gig.plannedIncome`, incl. the buyout, `plannedTravel`, `plannedPeople`, `plannedAt`), so "expected" stays what was expected. Gigs played before the freeze got today's settings. Editors can refresh a frozen estimate, for a deal filled in late; moving the gig to today or later thaws it until it is played again.
- A gig with entries cannot be deleted.
- Admins and editors keep the books; every band member reads them; crew see none of it.

## Consequences

- Good: a receipt and "fee received" are the same kind of row, so nothing is counted twice and later layers (receipts, tour and band entries, split, year overview) all sum the same table.
- Good: plan and reality stay comparable after settings change.
- Bad: entering the fee twice (deal and entry) is extra work; the prefill eases it.
- Bad: this is not tax-grade bookkeeping. There is no immutable journal, no VAT and no chart of accounts; an entry can be edited or deleted. Exports are input for the tax advisor, not the books.
