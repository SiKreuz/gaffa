import { getIntlayer } from "intlayer";

import type { LedgerCategory, LedgerDirection } from "#lib/enums.js";
import type { Locale } from "#lib/i18n/locale.js";

import { shownState } from "./entryAccess";
import type { EntryState } from "./entryAccess";
import type { EntryScopeKind } from "./entryScope";
import { gigPlace, plannedFeeCents, plannedResultCents, withoutTravel } from "./finance";
import type { LedgerEntry } from "./finance.types";
import { countsAsBooked, plannedTourTravelCents } from "./year";
import type { YearBooks, YearGig, YearTour } from "./year.types";

export type CsvLine = {
  date: string;
  scope: EntryScopeKind;
  name: string;
  direction: LedgerDirection;
  category: LedgerCategory;
  note: string;
  amount: number;
  heldBy: string | null;
  state: EntryState | null;
  estimated: boolean;
};

const columns = [
  "date",
  "scope",
  "name",
  "direction",
  "category",
  "note",
  "income",
  "costs",
  "heldBy",
  "state",
  "estimated",
] as const;

type CsvLabels = {
  columns: Record<(typeof columns)[number], string>;
  scopes: Record<EntryScopeKind, string>;
  directions: Record<LedgerDirection, string>;
  categories: Record<LedgerCategory, string>;
  states: Record<EntryState, string>;
  bandAccount: string;
  yes: string;
  no: string;
};

function entryLine(entry: LedgerEntry, scope: EntryScopeKind, name: string): CsvLine {
  return {
    date: entry.date,
    scope,
    name,
    direction: entry.direction,
    category: entry.category,
    note: entry.note,
    amount: entry.amount,
    heldBy: entry.heldBy?.name ?? null,
    state: shownState(entry),
    estimated: false,
  };
}

function estimateLines(gig: YearGig): CsvLine[] {
  const expected = gig.tour === null ? gig.expected : withoutTravel(gig.expected);
  const { travel, support, rent } = expected;
  if (plannedResultCents(expected) === null) {
    return [];
  }
  const fee = (plannedFeeCents(expected) ?? 0) / 100;
  const planned: Pick<CsvLine, "direction" | "category" | "amount">[] = [
    { direction: fee < 0 ? "expense" : "income", category: "fee", amount: Math.abs(fee) },
    { direction: "expense", category: "travel", amount: travel ?? 0 },
    { direction: "expense", category: "support", amount: support ?? 0 },
    { direction: "expense", category: "rent", amount: rent ?? 0 },
  ];
  return planned
    .filter(({ amount }) => amount > 0)
    .map(({ direction, category, amount }) => ({
      date: gig.date,
      scope: "gig",
      name: gigPlace(gig),
      direction,
      category,
      note: "",
      amount,
      heldBy: null,
      state: null,
      estimated: true,
    }));
}

function tourTravelLine(tour: YearTour, stops: readonly YearGig[]): CsvLine[] {
  const travel = plannedTourTravelCents(tour, stops);
  const [date] = stops.map((gig) => gig.date).toSorted();
  if (travel === null || travel === 0 || date === undefined) {
    return [];
  }
  return [
    {
      date,
      scope: "tour",
      name: tour.name,
      direction: "expense",
      category: "travel",
      note: "",
      amount: travel / 100,
      heldBy: null,
      state: null,
      estimated: true,
    },
  ];
}

function tourTravelLines(gigs: readonly YearGig[]): CsvLine[] {
  const tours = new Map<YearTour["id"], YearTour>();
  for (const { tour } of gigs) {
    if (tour) {
      tours.set(tour.id, tour);
    }
  }
  return [...tours.values()].flatMap((tour) =>
    tourTravelLine(
      tour,
      gigs.filter((gig) => gig.tour?.id === tour.id),
    ),
  );
}

export function yearLines({ gigs, tourEntries, bandEntries }: YearBooks): CsvLine[] {
  const lines = [
    ...gigs.flatMap((gig) =>
      countsAsBooked(gig)
        ? gig.entries.map((entry) => entryLine(entry, "gig", gigPlace(gig)))
        : estimateLines(gig),
    ),
    ...tourTravelLines(gigs),
    ...tourEntries.map((entry) => entryLine(entry, "tour", entry.tour.name)),
    ...bandEntries.map((entry) => entryLine(entry, "band", "")),
  ];
  return lines.toSorted((a, b) => a.date.localeCompare(b.date));
}

export function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/u.test(value) ? `'${value}` : value;
  return /[;"\r\n]/u.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

export const germanDate = (isoDate: string) => isoDate.split("-").toReversed().join(".");

export const germanAmount = (euros: number) =>
  (Math.round(euros * 100) / 100).toFixed(2).replace(".", ",");

function payerCell(line: CsvLine, labels: CsvLabels): string {
  if (line.estimated) {
    return "";
  }
  return line.heldBy ?? labels.bandAccount;
}

function lineCells(line: CsvLine, labels: CsvLabels): string[] {
  return [
    germanDate(line.date),
    labels.scopes[line.scope],
    line.name,
    labels.directions[line.direction],
    labels.categories[line.category],
    line.note,
    line.direction === "income" ? germanAmount(line.amount) : "",
    line.direction === "expense" ? germanAmount(line.amount) : "",
    payerCell(line, labels),
    line.state === null ? "" : labels.states[line.state],
    line.estimated ? labels.yes : labels.no,
  ];
}

const byteOrderMark = String.fromCodePoint(65_279);

export function csvDocument(rows: readonly (readonly string[])[]): string {
  const text = rows.map((cells) => cells.map((cell) => csvCell(cell)).join(";")).join("\r\n");
  return `${byteOrderMark}${text}\r\n`;
}

export function yearCsv(lines: readonly CsvLine[], locale: Locale): string {
  const labels: CsvLabels = getIntlayer("yearCsv", locale);
  return csvDocument([
    columns.map((column) => labels.columns[column]),
    ...lines.map((line) => lineCells(line, labels)),
  ]);
}
