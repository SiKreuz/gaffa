---
status: accepted
date: 2026-11-29
supersedes:
superseded-by:
paths:
  [
    "src/lib/finance/**",
    "src/lib/gig/server/frozenEstimate.service.ts",
    "src/routes/finances/**",
    "prisma/contract.prisma",
  ]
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

- An entry has a direction (`income`, `expense`), a category (`fee`, `merch`, `buyout`, `travel`, `support`, `lodging`, `catering`, `crew`, `gear`, `other`), a positive amount in euros with at most two decimals and at most 1,000,000, a date and a note. The sign comes from the direction. Sums are taken in integer cents.
- An entry belongs to a gig (`gigId`), to a tour (`tourId`) or to neither, which makes it a band-level cost such as the rehearsal room. At most one of the two is set; SQLite can't check that in the contract, so the input schema and the service guarantee it. A tour is compared as a whole: its planned result is the sum of its confirmed gigs' estimates, its actual result the entries of its gigs plus its own.
- An entry counts toward the result as soon as it exists.
- Entries are single rows with their own ids, added, edited and deleted one at a time (not a list replaced wholesale), because receipts and reimbursement attach to single entries. They are deleted for real: the ledger is no journal, so no tombstone (ADR-0009 is for rows that must keep their identity).
- The estimate of a played gig is frozen once (`Gig.plannedIncome`, incl. the buyout, `plannedTravel`, `plannedSupport`, `plannedPeople`, `plannedAt`), so "expected" stays what was expected. Gigs played before the freeze got today's settings. Editors can refresh a frozen estimate, for a deal filled in late; moving the gig to today or later thaws it until it is played again.
- When the band headlines, each line-up row may carry the fee its support act gets (`SupportAct.fee`). Their sum is a planned cost like travel: the deal section's net, per-person share and break-even subtract it, it is frozen as `plannedSupport` (null when no act has a fee, and for gigs frozen before the column existed, which reads as no plan for that line), and it is booked as `support` entries. Editors book them; the category is not offered to members submitting receipts. Crew never see the fee.
- A gig with entries cannot be deleted, nor can a tour with entries of its own.
- Who holds the money is part of the entry (`heldById`): empty is the band account; on an expense it is the person who paid out of pocket, on an income the person who holds the cash and owes it to the band. Such an entry stays open until it is settled (`settledAt`, `settledById`); a settled entry cannot be edited or deleted, by anyone, until it is un-ticked. Names are read with deleted users included.
- One receipt file per entry (photo or PDF, HEIC included), stored in `DATA_DIR/receipts/` like band documents (ADR-0012) and served by `GET /finances/receipts/[id]`.
- Admins and editors keep the books and enter anything for anyone, the sound engineer included; every band member reads them. Any band member, viewers included, enters their own expenses (paid by themselves or from the band account) on a gig, a tour or the band, and edits or deletes them while they are open. The service decides: the action passes the person's access (`entryAccess`) and the service refuses everything else.
- Crew see nothing of the books, with one exception: the sound engineer submits their own receipts, paid by themselves only, on the gigs they mix and on a tour that contains one (never on the band), and sees, edits and deletes only those (while open) and whether each was paid back. They get the receipt of their own entries and nothing else.

## Consequences

- Good: a receipt and "fee received" are the same kind of row, so nothing is counted twice and later layers (receipts, tour and band entries, split, year overview) all sum the same table.
- Good: plan and reality stay comparable after settings change.
- Bad: entering the fee twice (deal and entry) is extra work; the prefill eases it.
- Bad: this is not tax-grade bookkeeping. There is no immutable journal, no VAT and no chart of accounts; an entry can be edited or deleted. Exports are input for the tax advisor, not the books.
