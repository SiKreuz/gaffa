import { applies } from "./checks";
import { confirmedPlanCents, tourTravelCents, withoutTravel } from "./finance";
import type { LedgerEntry } from "./finance.types";
import type { PayoutCount, TourEntry, YearBooks, YearGig, YearTour } from "./year.types";

export const settlementGroups = ["toSettle", "upcoming", "settled"] as const;

export type SettlementGroup = (typeof settlementGroups)[number];

type Figures = { planned: number | null; actual: number | null; difference: number | null };

type Counts = { entryCount: number; openCount: number };

export type SettlementLine = Figures & { gig: YearGig };

type OwnLine = Figures & { entryCount: number };

export type SettlementRow = (
  | { kind: "gig"; gig: YearGig }
  | {
      kind: "tour";
      tour: YearTour;
      gigs: SettlementLine[];
      own: OwnLine | null;
    }
) &
  Figures &
  Counts & { date: string; lastDay: string; payout: PayoutCount };

export type SettlementOverview = {
  groups: Record<SettlementGroup, SettlementRow[]>;
  band: { entryCount: number; actual: number | null };
};

type Entry = Pick<LedgerEntry, "direction" | "amount" | "heldBy" | "payLater" | "settledAt">;

const toCents = (euros: number) => Math.round(euros * 100);

const toEuros = (cents: number | null) => (cents === null ? null : cents / 100);

function actualCents(entries: readonly Entry[], settled = false): number | null {
  if (entries.length === 0 && !settled) {
    return null;
  }
  return entries.reduce(
    (sum, { direction, amount }) => sum + (direction === "income" ? 1 : -1) * toCents(amount),
    0,
  );
}

function figures(
  planned: number | null,
  entries: readonly Entry[],
  settled: boolean,
): Figures & Counts {
  const actual = actualCents(entries, settled);
  return {
    planned: toEuros(planned),
    actual: toEuros(actual),
    difference: planned === null || actual === null ? null : toEuros(actual - planned),
    entryCount: entries.length,
    openCount: entries.filter((entry) => applies(entry, "settled") && entry.settledAt === null)
      .length,
  };
}

const confirmed = (gig: YearGig) => ({
  confirmed: gig.status === "confirmed",
  expected: gig.expected,
});

function gigRow(gig: YearGig): SettlementRow {
  return {
    kind: "gig",
    gig,
    date: gig.date,
    lastDay: gig.lastDay,
    payout: gig.payout,
    ...figures(confirmedPlanCents([confirmed(gig)]), gig.entries, gig.settled),
  };
}

function tourLine(gig: YearGig): SettlementLine {
  const { planned, actual, difference } = figures(
    confirmedPlanCents([{ ...confirmed(gig), expected: withoutTravel(gig.expected) }]),
    gig.entries,
    gig.settled,
  );
  return { gig, planned, actual, difference };
}

function ownLine(
  stops: readonly YearGig[],
  own: readonly TourEntry[],
  settled: boolean,
): OwnLine | null {
  const travel = tourTravelCents(stops.map((gig) => confirmed(gig)));
  if (own.length === 0 && travel === null) {
    return null;
  }
  const { planned, actual, difference, entryCount } = figures(
    travel === null ? null : 0 - travel,
    own,
    settled,
  );
  return { planned, actual, difference, entryCount };
}

const latest = (dates: readonly string[]) => dates.toSorted().at(-1) ?? "";

const earliest = (dates: readonly string[]) => dates.toSorted()[0] ?? "";

function tourRow(
  tour: YearTour,
  gigs: readonly YearGig[],
  own: readonly TourEntry[],
): SettlementRow {
  const stops = gigs.toSorted((a, b) => a.date.localeCompare(b.date));
  const ownDates = own.map((entry) => entry.date);
  const dates = stops.length > 0 ? stops.map((gig) => gig.date) : ownDates;
  return {
    kind: "tour",
    tour,
    gigs: stops.map((gig) => tourLine(gig)),
    own: ownLine(stops, own, tour.settled),
    date: earliest(dates),
    lastDay: latest([
      ...(tour.lastDay === null ? [] : [tour.lastDay]),
      ...(stops.length > 0 ? stops.map((gig) => gig.lastDay) : ownDates),
    ]),
    payout: tour.payout,
    ...figures(
      confirmedPlanCents(stops.map((gig) => confirmed(gig))),
      [...stops.flatMap((gig) => gig.entries), ...own],
      tour.settled,
    ),
  };
}

function tourRows({ gigs, tourEntries }: YearBooks): SettlementRow[] {
  const tours = new Map<YearTour["id"], YearTour>();
  for (const tour of [...gigs.map((gig) => gig.tour), ...tourEntries.map((entry) => entry.tour)]) {
    if (tour) {
      tours.set(tour.id, tour);
    }
  }
  return [...tours.values()].map((tour) =>
    tourRow(
      tour,
      gigs.filter((gig) => gig.tour?.id === tour.id),
      tourEntries.filter((entry) => entry.tour.id === tour.id),
    ),
  );
}

function groupOf(row: SettlementRow, today: string): SettlementGroup {
  const settled = row.kind === "tour" ? row.tour.settled : row.gig.settled;
  if (settled) {
    return "settled";
  }
  return row.lastDay < today ? "toSettle" : "upcoming";
}

const byDate = (a: SettlementRow, b: SettlementRow) => a.date.localeCompare(b.date);

export function settlementOverview(books: YearBooks, today: string): SettlementOverview {
  const rows = [
    ...tourRows(books),
    ...books.gigs.filter((gig) => gig.tour === null).map((gig) => gigRow(gig)),
  ].toSorted(byDate);
  const grouped = Map.groupBy(rows, (row) => groupOf(row, today));
  return {
    groups: {
      toSettle: grouped.get("toSettle") ?? [],
      upcoming: grouped.get("upcoming") ?? [],
      settled: (grouped.get("settled") ?? []).toReversed(),
    },
    band: { entryCount: books.bandEntries.length, actual: toEuros(actualCents(books.bandEntries)) },
  };
}
