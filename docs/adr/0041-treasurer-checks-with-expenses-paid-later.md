---
status: accepted
date: 2026-12-04
supersedes: ADR-0039
superseded-by:
paths:
  [
    "prisma/contract.prisma",
    "src/lib/finance/checks.ts",
    "src/lib/finance/todo.ts",
    "src/lib/finance/server/check.service.ts",
    "src/lib/finance/server/todo.service.ts",
    "src/lib/finance/components/EntryForm.svelte",
    "src/routes/finances/**",
  ]
---

# Treasurer checks with expenses paid later, member invoices and receipt ZIP

## Context

ADR-0032 keeps one stamp per entry, `settledAt` ("paid back" or "handed in"), ticked on a payouts page that nets expenses against shares. The treasurer has no record of whether a receipt was filed or entered in the EÜR, and no single list of what is still to do. Shares are paid out by bank transfer, which the tax advisor wants backed by an invoice from the member. The advisor also asks for the receipts of a gig or tour in one go.

ADR-0039 decided all of this but never let Ausgeglichen apply to a band-account expense. Invoices from outside, such as a support act's fee, arrive before the band account pays them; once filed and booked they dropped off the to-do list unpaid.

## Options

- **Three manual checks on each ledger entry, one to-do list**: Abgelegt, In EÜR, Ausgeglichen; the list shows what is not done.
- **A status column per entry** (open, filed, booked, done): forces an order the treasurer doesn't work in.
- **Derive "done" from the gig being settled**: says nothing about filing or the EÜR.
- **Band-account expenses: a "paid later" flag chosen when entering**: card payments stay two checks, invoices get a third.
- **Band-account expenses: Ausgeglichen always applies**: every card payment needs an extra click.
- **Band-account expenses: enter them only once paid**: nothing reminds anyone to pay.
- **Gaffa generates the members' invoices**: makes Gaffa issue tax documents on the members' behalf.

## Decision

We choose three checks on `LedgerEntry`: `filedAt/filedById`, `bookedAt/bookedById` and the existing `settledAt/settledById` as Ausgeglichen. Ausgeglichen applies to an entry a person holds, to band-account income (received) and to a band-account expense entered as not yet paid (`LedgerEntry.payLater`, "bezahlt"). The entry form asks "Schon bezahlt" for a band-account expense, ticked by default; the service stores `payLater` only on a band-account expense. Existing entries count as already paid. An entry is done when every check that applies is set; "open" is derived, not stored. Existing entries with `settledAt` get all three checks in the same migration. The to-do list "Offene Belege" on `/finances?view=todo` is for `finance` only, grouped per tour, gig and month. A member can't change an entry once any check is set; finance stays locked only by `settledAt`, and changing amount, date, category or direction of an entry in the EÜR clears In EÜR with a notice.

Members write their invoices themselves and upload them to `DATA_DIR/invoices/`, assigning settled shares; Gaffa never generates one. An invoice carries the same three checks, and ticking it Ausgeglichen pays its shares. This replaces the payouts page and the "Alle Buchungen" view; a share paid there sits on no invoice, and finance can take its payout back on the gig's or tour's Abrechnung so the settlement can be reopened. Crew see and invoice their own shares the same way (widening ADR-0020); they still see no split and no one else's shares.

Finance downloads a group's receipts as a ZIP built in memory by a GET endpoint, with an overview CSV; downloading ticks nothing. It uses `fflate` (pinned, store-only).

## Consequences

- Good: one list says what the treasurer still has to do, and the checks follow how the books are really kept.
- Good: invoices give the advisor a document for every payout, without Gaffa writing tax documents.
- Good: an unpaid invoice stays on the to-do list until it is paid.
- Bad: three stamps instead of one, and a new dependency (`fflate`) and upload folder that backups must include.
- Bad: a member can no longer fix a typo once the treasurer has filed the entry.
