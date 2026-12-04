import { ledgerCategories } from "#lib/enums.js";
import type { LedgerCategory, LedgerDirection } from "#lib/enums.js";
import { plannedFigures } from "#lib/gig/gig.js";
import type { PlannedFigures } from "#lib/gig/gig.js";
import type { GigChoice, GigDetail, SupportAct } from "#lib/gig/gig.types.js";
import type { LedgerEntryId } from "#lib/ids.js";
import type { TravelSettings } from "#lib/travel/travel.js";

import type { LedgerEntry, Share } from "./finance.types";

type Booked = Pick<LedgerEntry, "direction" | "category" | "amount">;

export type Expected = Pick<PlannedFigures, "income" | "travel" | "support" | "rent">;

type PaidAct = Pick<SupportAct, "name" | "fee">;

type ComparisonKey = Exclude<LedgerCategory, "buyout">;

type ComparisonLine = {
  key: ComparisonKey;
  expected: number | null;
  actual: number;
  difference: number;
};

export type Comparison = {
  lines: ComparisonLine[];
  result: { expected: number | null; actual: number; difference: number | null };
};

export type EntryDraft = Pick<LedgerEntry, "direction" | "category" | "date" | "note"> & {
  amount: number | null;
};

export type OpenEntry = EntryDraft &
  Pick<LedgerEntry, "heldBy" | "payLater" | "receipt"> & { id: LedgerEntryId | null };

export const financeViews = ["todo", "mine", "shares", "settlements"] as const;

export type FinanceView = (typeof financeViews)[number];

export function queryAction(name: string, search: string): string {
  const params = new URLSearchParams(search);
  for (const key of [...params.keys()].filter((found) => found.startsWith("/"))) {
    params.delete(key);
  }
  const kept = params.toString();
  return kept === "" ? `?/${name}` : `?${kept}&/${name}`;
}

const lineOrder: readonly ComparisonKey[] = [
  "fee",
  "merch",
  "travel",
  "support",
  "rent",
  "lodging",
  "catering",
  "crew",
  "gear",
  "other",
];

const incomeCategories: ReadonlySet<LedgerCategory> = new Set(["fee", "merch", "buyout"]);

const toCents = (euros: number) => Math.round(euros * 100);

const toEuros = (cents: number) => cents / 100;

const signedCents = (entry: Booked) =>
  entry.direction === "income" ? toCents(entry.amount) : 0 - toCents(entry.amount);

const lineOf = (category: LedgerCategory): ComparisonKey =>
  category === "buyout" ? "fee" : category;

export function bookedAmount(entry: Booked): number {
  return toEuros(signedCents(entry));
}

export function defaultDirection(category: LedgerCategory): LedgerDirection {
  return incomeCategories.has(category) ? "income" : "expense";
}

export const receiptCategories = ledgerCategories.filter(
  (category) => defaultDirection(category) === "expense" && category !== "support",
);

export function gigPlace({ title, venue }: GigChoice): string {
  return venue ? [venue.name, venue.city].filter(Boolean).join(", ") : title;
}

type Person = NonNullable<LedgerEntry["heldBy"]>;

export function payerChoices(people: readonly Person[], current: Person | null): Person[] {
  const choices = people.map(({ id, name }) => ({ id, name }));
  return current === null || choices.some((person) => person.id === current.id)
    ? choices
    : [...choices, current];
}

export function receiptDraft(date: string, payer: LedgerEntry["heldBy"]): OpenEntry {
  return {
    id: null,
    direction: "expense",
    category: "travel",
    amount: null,
    date,
    note: "",
    heldBy: payer,
    payLater: false,
    receipt: null,
  };
}

export function entryTotals(entries: readonly Booked[]) {
  let income = 0;
  let costs = 0;
  for (const entry of entries) {
    if (entry.direction === "income") {
      income += toCents(entry.amount);
    } else {
      costs += toCents(entry.amount);
    }
  }
  return { income: toEuros(income), costs: toEuros(costs), result: toEuros(income - costs) };
}

function actualCents(entries: readonly Booked[]): Map<ComparisonKey, number> {
  const actual = new Map<ComparisonKey, number>();
  for (const entry of entries) {
    const key = lineOf(entry.category);
    actual.set(key, (actual.get(key) ?? 0) + signedCents(entry));
  }
  return actual;
}

export function plannedFeeCents({ income, rent }: Pick<Expected, "income" | "rent">) {
  return income === null ? null : toCents(income) + toCents(rent ?? 0);
}

function plannedCents(expected: Expected): Map<ComparisonKey, number> {
  const { travel, support, rent } = expected;
  const fee = plannedFeeCents(expected);
  const planned = new Map<ComparisonKey, number>();
  if (fee !== null) {
    planned.set("fee", fee);
  }
  if (travel !== null) {
    planned.set("travel", 0 - toCents(travel));
  }
  if (support !== null) {
    planned.set("support", 0 - toCents(support));
  }
  if (rent !== null && rent > 0) {
    planned.set("rent", 0 - toCents(rent));
  }
  return planned;
}

export function plannedResultCents({ income, travel, support }: Expected): number | null {
  return income === null ? null : toCents(income) - toCents(travel ?? 0) - toCents(support ?? 0);
}

export function confirmedPlanCents(
  gigs: readonly { confirmed: boolean; expected: Expected }[],
): number | null {
  const known = gigs.flatMap(({ confirmed, expected }) => {
    const cents = plannedResultCents(expected);
    return cents === null || !confirmed ? [] : [cents];
  });
  return known.length === 0 ? null : known.reduce((sum, cents) => sum + cents, 0);
}

export function withoutTravel(expected: Expected): Expected {
  return { ...expected, travel: null };
}

export function settlementPlan(expected: Expected, onTour: boolean): Expected {
  return onTour ? withoutTravel(expected) : expected;
}

export function tourTravelCents(
  gigs: readonly { confirmed: boolean; expected: Expected }[],
): number | null {
  const known = gigs.flatMap(({ confirmed, expected }) =>
    confirmed && expected.travel !== null && plannedResultCents(expected) !== null
      ? [toCents(expected.travel)]
      : [],
  );
  return known.length === 0 ? null : known.reduce((sum, cents) => sum + cents, 0);
}

export function bookedTravel(entries: readonly Booked[]): boolean {
  return entries.some((entry) => entry.category === "travel");
}

export function settlementComparison(expected: Expected, entries: readonly Booked[]): Comparison {
  const actual = actualCents(entries);
  const planned = plannedCents(expected);
  const lines = lineOrder
    .filter((key) => planned.has(key) || actual.has(key))
    .map((key) => {
      const plan = planned.get(key) ?? null;
      const real = actual.get(key) ?? 0;
      return {
        key,
        expected: plan === null ? null : toEuros(plan),
        actual: toEuros(real),
        difference: toEuros(real - (plan ?? 0)),
      };
    });
  const realResult = entries.reduce((sum, entry) => sum + signedCents(entry), 0);
  const planResult = plannedResultCents(expected);
  return {
    lines,
    result: {
      expected: planResult === null ? null : toEuros(planResult),
      actual: toEuros(realResult),
      difference: planResult === null ? null : toEuros(realResult - planResult),
    },
  };
}

export function expectedFor(gig: GigDetail, settings: TravelSettings): Expected {
  const { income, travel, support, rent } = gig.planned ?? plannedFigures(gig, settings);
  return { income, travel, support, rent };
}

function supportDrafts(support: number | null, lineup: readonly PaidAct[], date: string) {
  const paid = lineup.flatMap(({ name, fee }) =>
    fee !== null && fee > 0 ? [{ amount: fee, note: name }] : [],
  );
  const planned = support !== null && support > 0 ? [{ amount: support, note: "" }] : [];
  return (paid.length > 0 ? paid : planned).map(({ amount, note }): EntryDraft => ({
    direction: "expense",
    category: "support",
    amount,
    date,
    note,
  }));
}

function feeDrafts(expected: Expected, date: string): EntryDraft[] {
  const fee = plannedFeeCents(expected);
  if (fee === null || fee === 0) {
    return [];
  }
  const direction = fee > 0 ? "income" : "expense";
  return [{ direction, category: "fee", amount: toEuros(Math.abs(fee)), date, note: "" }];
}

function costDraft(category: LedgerCategory, amount: number | null, date: string): EntryDraft[] {
  return amount !== null && amount > 0
    ? [{ direction: "expense", category, amount, date, note: "" }]
    : [];
}

export function estimateDrafts(
  expected: Expected,
  date: string,
  lineup: readonly PaidAct[],
): EntryDraft[] {
  return [
    ...feeDrafts(expected, date),
    ...costDraft("travel", expected.travel, date),
    ...supportDrafts(expected.support, lineup, date),
    ...costDraft("rent", expected.rent, date),
  ];
}

export function tourDrafts(travel: number | null, date: string): EntryDraft[] {
  return costDraft("travel", travel, date);
}

export function payoutTakesBack(share: Pick<Share, "paidAt" | "invoiced">): boolean {
  return share.paidAt !== null && !share.invoiced;
}
