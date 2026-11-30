import { ledgerCategories } from "#lib/enums.js";
import type { LedgerCategory, LedgerDirection } from "#lib/enums.js";
import { plannedFigures } from "#lib/gig/gig.js";
import type { PlannedFigures } from "#lib/gig/gig.js";
import type { GigChoice, GigDetail, SupportAct } from "#lib/gig/gig.types.js";
import type { LedgerEntryId } from "#lib/ids.js";
import type { TravelSettings } from "#lib/travel/travel.js";

import type { LedgerEntry } from "./finance.types";

type Booked = Pick<LedgerEntry, "direction" | "category" | "amount">;

export type Expected = Pick<PlannedFigures, "income" | "travel" | "support">;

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
  Pick<LedgerEntry, "heldBy" | "receipt"> & { id: LedgerEntryId | null };

export const financeViews = ["mine", "all", "year"] as const;

export type FinanceView = (typeof financeViews)[number];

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

function plannedCents({ income, travel, support }: Expected): Map<ComparisonKey, number> {
  const planned = new Map<ComparisonKey, number>();
  if (income !== null) {
    planned.set("fee", toCents(income));
  }
  if (travel !== null) {
    planned.set("travel", 0 - toCents(travel));
  }
  if (support !== null) {
    planned.set("support", 0 - toCents(support));
  }
  return planned;
}

export function plannedResultCents({ income, travel, support }: Expected): number | null {
  return income === null ? null : toCents(income) - toCents(travel ?? 0) - toCents(support ?? 0);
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
  const { income, travel, support } = gig.planned ?? plannedFigures(gig, settings);
  return { income, travel, support };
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

export function estimateDrafts(
  { income, travel, support }: Expected,
  date: string,
  lineup: readonly PaidAct[],
): EntryDraft[] {
  const drafts: EntryDraft[] = [];
  if (income !== null && income > 0) {
    drafts.push({ direction: "income", category: "fee", amount: income, date, note: "" });
  }
  if (income !== null && income < 0) {
    drafts.push({ direction: "expense", category: "fee", amount: -income, date, note: "" });
  }
  if (travel !== null && travel > 0) {
    drafts.push({ direction: "expense", category: "travel", amount: travel, date, note: "" });
  }
  return [...drafts, ...supportDrafts(support, lineup, date)];
}
