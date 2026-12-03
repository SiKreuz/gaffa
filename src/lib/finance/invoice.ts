import { byName } from "#lib/sort.js";

import { anyChecked, checkKinds, stampOf } from "./checks";
import type { Stamps } from "./checks";
import { gigPlace } from "./finance";
import type { Invoice, ShareLine, ShareScope } from "./invoice.types";

export type ShareState = "open" | "invoiced" | "paid";

const toCents = (euros: number) => Math.round(euros * 100);

export function sumOf(items: readonly { amount: number }[]): number {
  return items.reduce((cents, item) => cents + toCents(item.amount), 0) / 100;
}

export function shareState({
  invoiceId,
  paidAt,
}: Pick<ShareLine, "invoiceId" | "paidAt">): ShareState {
  if (paidAt !== null) {
    return "paid";
  }
  return invoiceId === null ? "open" : "invoiced";
}

export function invoiceable(share: ShareLine): boolean {
  return shareState(share) === "open" && toCents(share.amount) > 0;
}

export function invoiceAmount(invoice: Pick<Invoice, "shares">): number {
  return sumOf(invoice.shares);
}

export function mayWithdraw(invoice: Stamps): boolean {
  return !anyChecked(invoice);
}

export function invoiceDone(invoice: Stamps): boolean {
  return checkKinds.every((check) => stampOf(invoice, check) !== null);
}

export function shareSummary(shares: readonly ShareLine[]) {
  const open = shares.filter((share) => invoiceable(share));
  const waiting = shares.filter((share) => shareState(share) === "invoiced");
  return { open: sumOf(open), openCount: open.length, waiting: sumOf(waiting) };
}

export function unpaidTotals(shares: readonly ShareLine[]): { amount: number; people: number } {
  const owed = shares.filter((share) => share.paidAt === null && toCents(share.amount) > 0);
  return { amount: sumOf(owed), people: new Set(owed.map((share) => share.person.id)).size };
}

type Person = ShareLine["person"];

export function uninvoicedByPerson(
  shares: readonly ShareLine[],
): { person: Person; amount: number }[] {
  const byPerson = new Map<Person["id"], { person: Person; shares: ShareLine[] }>();
  for (const share of shares.filter((open) => invoiceable(open))) {
    const found = byPerson.get(share.person.id) ?? { person: share.person, shares: [] };
    found.shares.push(share);
    byPerson.set(share.person.id, found);
  }
  return [...byPerson.values()]
    .map(({ person, shares: owed }) => ({ person, amount: sumOf(owed) }))
    .toSorted((a, b) => byName(a.person, b.person));
}

export function scopeName(scope: ShareScope): string {
  return scope.kind === "gig" ? gigPlace(scope.gig) : scope.tour.name;
}

export function scopeCounts(shares: readonly { scope: ShareScope }[]) {
  const gigs = shares.filter((share) => share.scope.kind === "gig").length;
  return { gigs, tours: shares.length - gigs };
}
