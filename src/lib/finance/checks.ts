import type { LedgerEntryId, UserId } from "#lib/ids.js";

import type { LedgerEntry } from "./finance.types";

export const checkKinds = ["filed", "booked", "settled"] as const;

export type CheckKind = (typeof checkKinds)[number];

export type SettledLabel = "refund" | "payin" | "received" | "paid";

type Held = Pick<LedgerEntry, "direction" | "payLater"> & { heldBy: { id: UserId } | null };

export type Stamps = { filedAt: object | null; bookedAt: object | null; settledAt: object | null };

type Checked = Held & Stamps;

type Payment = Pick<LedgerEntry, "direction"> & { heldById: UserId | null; payLater: boolean };

export function storedPayLater({ direction, heldById, payLater }: Payment): boolean {
  return payLater && direction === "expense" && heldById === null;
}

export function settledLabel({ direction, heldBy, payLater }: Held): SettledLabel | null {
  if (heldBy === null) {
    if (direction === "income") {
      return "received";
    }
    return payLater ? "paid" : null;
  }
  return direction === "income" ? "payin" : "refund";
}

export function applies(entry: Held, check: CheckKind): boolean {
  return check !== "settled" || settledLabel(entry) !== null;
}

export function stampOf(entry: Stamps, check: CheckKind): object | null {
  if (check === "filed") {
    return entry.filedAt;
  }
  return check === "booked" ? entry.bookedAt : entry.settledAt;
}

export function anyChecked(entry: Stamps): boolean {
  return entry.filedAt !== null || entry.bookedAt !== null || entry.settledAt !== null;
}

export function isDone(entry: Checked): boolean {
  return checkKinds.every((check) => !applies(entry, check) || stampOf(entry, check) !== null);
}

export function checksFor(entry: Held): CheckKind[] {
  return checkKinds.filter((check) => applies(entry, check));
}

export function doneOnceTicked(
  item: Stamps,
  check: CheckKind,
  applying: readonly CheckKind[],
): boolean {
  if (!applying.includes(check) || stampOf(item, check) !== null) {
    return false;
  }
  return applying.every((other) => other === check || stampOf(item, other) !== null);
}

export function stepsOf(entries: readonly Checked[]): { done: number; total: number } {
  const steps = entries.flatMap((entry) =>
    checkKinds.filter((check) => applies(entry, check)).map((check) => stampOf(entry, check)),
  );
  return { done: steps.filter((stamp) => stamp !== null).length, total: steps.length };
}

type Booking = Pick<LedgerEntry, "amount" | "date" | "category" | "direction">;

export function changesBooking(before: Booking, after: Booking): boolean {
  return (
    before.amount !== after.amount ||
    before.date !== after.date ||
    before.category !== after.category ||
    before.direction !== after.direction
  );
}

export function bulkChange(
  entries: readonly (Checked & Pick<LedgerEntry, "id">)[],
  check: CheckKind,
): { on: boolean; ids: LedgerEntryId[] } {
  const applicable = entries.filter((entry) => applies(entry, check));
  const open = applicable.filter((entry) => stampOf(entry, check) === null);
  const on = open.length > 0 || applicable.length === 0;
  return { on, ids: (on ? open : applicable).map((entry) => entry.id) };
}
