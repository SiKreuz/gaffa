import { countable } from "#lib/countable.js";
import { estimate } from "#lib/deal/deal.js";
import type { GigDeal } from "#lib/deal/deal.types.js";
import type { GigStatus } from "#lib/enums.js";
import type { GigId, TourId } from "#lib/ids.js";
import { comingIds } from "#lib/rsvp/roster.js";
import { compareText } from "#lib/sort.js";
import { onRoute } from "#lib/tour/tour.js";
import { fuelPrices, travelCost, tripOf } from "#lib/travel/travel.js";
import type { FuelPrices, TravelSettings } from "#lib/travel/travel.js";
import type { GigTravel } from "#lib/travel/travel.types.js";

import type { TimetableEntryInput } from "./gig.schema";
import type { GigDetail, GigNeighbours, GigRsvp, SupportAct } from "./gig.types";
import { isOver } from "./status";

export const defaultTimetable: TimetableEntryInput[] = [
  { kind: "getin", start: "", end: "", label: "", fixed: true },
  { kind: "soundcheck", start: "", end: "", label: "", fixed: false },
  { kind: "doors", start: "", end: "", label: "", fixed: false },
  { kind: "show", start: "", end: "", label: "", fixed: false },
];

export const answerDaysRange = { min: 1, max: 60 } as const;

export function defaultAnswerBy(
  today: string,
  gigDate: string,
  answerDays: number | null,
): string | null {
  if (answerDays === null) {
    return null;
  }
  const due = new Date(`${today}T00:00:00Z`);
  due.setUTCDate(due.getUTCDate() + answerDays);
  const answerBy = due.toISOString().slice(0, 10);
  return answerBy < gigDate ? answerBy : gigDate;
}

type ListedGig = { date: string; openUntil?: string | null; status: GigStatus };

const stillOn = (gig: ListedGig, today: string) => (gig.openUntil ?? gig.date) >= today;

export function byDateAndTitle(
  a: { date: string; title: string },
  b: { date: string; title: string },
): number {
  return a.date.localeCompare(b.date) || compareText(a.title, b.title);
}

type NeighbourCandidate = { id: GigId; title: string; date: string; status: GigStatus };

const skippedNeighbourStatuses: ReadonlySet<GigStatus> = new Set([
  "requested",
  "declined",
  "cancelled",
]);

export function gigNeighbours(gigs: readonly NeighbourCandidate[], id: GigId): GigNeighbours {
  const ordered = gigs
    .filter((gig) => gig.id === id || !skippedNeighbourStatuses.has(gig.status))
    .toSorted(byDateAndTitle);
  const index = ordered.findIndex((gig) => gig.id === id);
  const at = (position: number) => {
    const gig = index === -1 ? undefined : ordered[position];
    return gig ? { id: gig.id, date: gig.date } : null;
  };
  return { previous: at(index - 1), next: at(index + 1) };
}

export function byStatus<T extends ListedGig>(
  gigs: readonly T[],
  statuses: readonly GigStatus[],
): T[] {
  return gigs.filter((gig) => statuses.includes(gig.status));
}

export function gigOverview<T extends ListedGig>(
  gigs: readonly T[],
  statuses: readonly GigStatus[],
  today: string,
) {
  const visible = byStatus(gigs, statuses);
  const upcoming = visible.filter((gig) => stillOn(gig, today));
  const past = visible.filter((gig) => !stillOn(gig, today));
  return {
    upcoming,
    past: past.toReversed(),
    next: gigs.find(
      (gig) => stillOn(gig, today) && (gig.status === "pending" || gig.status === "confirmed"),
    ),
  };
}

type Crew = {
  rsvps: readonly GigRsvp[];
  tech: Pick<GigDetail["tech"], "soundEngineers">;
  travel: Pick<GigTravel, "passengers">;
};

export function headcount({ rsvps, tech, travel }: Crew): number {
  const seated = travel.passengers.map((passenger) => passenger.userId);
  return new Set([...comingIds(rsvps, tech.soundEngineers), ...seated]).size;
}

type FiguresGig = Crew & {
  deal: GigDeal;
  travel: GigTravel;
  tourLeg: { returnsHome: boolean } | null;
  lineup: readonly Pick<SupportAct, "fee">[];
};

export type GigFigures = {
  people: number;
  prices: FuelPrices;
  tripKm: number | null;
  cost: number | null;
  support: number | null;
  net: number | null;
  perPerson: number | null;
};

const cents = (euros: number) => Math.round(euros * 100);

function supportFees(lineup: FiguresGig["lineup"]): number | null {
  const fees = lineup.flatMap(({ fee }) => (fee === null ? [] : [cents(fee)]));
  return fees.length === 0 ? null : countable(fees.reduce((sum, fee) => sum + fee, 0) / 100);
}

export function gigFigures(gig: FiguresGig, settings: TravelSettings): GigFigures {
  const people = headcount(gig);
  const prices = fuelPrices(gig.travel, settings);
  const trip = tripOf(gig.travel, gig.tourLeg);
  const tripKm =
    trip.distanceKm === null || trip.returnKm === null
      ? null
      : countable(trip.distanceKm + trip.returnKm);
  const cost = travelCost(trip, gig.travel.cars, prices);
  const support = supportFees(gig.lineup);
  const { net, perPerson } = estimate(gig.deal, cost, people, support);
  return { people, prices, tripKm, cost, support, net, perPerson };
}

type PlannedGig = FiguresGig & { hospitality: { buyout: number | null } };

export type PlannedFigures = {
  income: number | null;
  travel: number | null;
  support: number | null;
  rent: number | null;
  people: number;
};

export function plannedFigures(gig: PlannedGig, settings: TravelSettings): PlannedFigures {
  const { people, cost, support } = gigFigures(gig, settings);
  const { income } = estimate(gig.deal, cost, people);
  const buyout = gig.hospitality.buyout ?? 0;
  return {
    income: income === null ? null : countable((cents(income) + cents(buyout)) / 100),
    travel: cost,
    support,
    rent: gig.deal.dealType === "venueRental" ? countable(gig.deal.rent) : null,
    people,
  };
}

type GroupedGig = {
  id: GigId;
  date: string;
  status: GigStatus;
  tour: { id: TourId; name: string } | null;
  tripKm: number | null;
};

type TourRun<T extends GroupedGig> = {
  key: GigId;
  tour: T["tour"];
  km: number | null;
  gigs: T[];
};

function runsOf<T extends GroupedGig>(gigs: readonly T[]): TourRun<T>[] {
  const runs: TourRun<T>[] = [];
  for (const gig of gigs) {
    const last = runs.at(-1);
    if (last && gig.tour !== null && last.tour?.id === gig.tour.id) {
      last.gigs.push(gig);
    } else {
      runs.push({ key: gig.id, tour: gig.tour, km: null, gigs: [gig] });
    }
  }
  return runs.map((run) => {
    const known = run.gigs.flatMap((gig) =>
      gig.tripKm === null || !onRoute(gig) ? [] : [gig.tripKm],
    );
    return { ...run, km: known.length > 0 ? known.reduce((sum, km) => sum + km, 0) : null };
  });
}

export type MonthGroup<T extends GroupedGig> = { month: string; runs: TourRun<T>[] };

export function monthGroups<T extends GroupedGig>(gigs: readonly T[]): MonthGroup<T>[] {
  return [...Map.groupBy(gigs, (gig) => gig.date.slice(0, 7))].map(([month, inMonth]) => ({
    month,
    runs: runsOf(inMonth),
  }));
}

export function yearGroups<T extends GroupedGig>(gigs: readonly T[]) {
  return [...Map.groupBy(gigs, (gig) => gig.date.slice(0, 4))].map(([year, inYear]) => ({
    year,
    count: inYear.length,
    months: monthGroups(inYear),
  }));
}

export function statusCounts(gigs: readonly { status: GigStatus }[]): Record<GigStatus, number> {
  const count = (status: GigStatus) => gigs.filter((gig) => gig.status === status).length;
  return {
    requested: count("requested"),
    pending: count("pending"),
    confirmed: count("confirmed"),
    declined: count("declined"),
    cancelled: count("cancelled"),
  };
}

export function upcomingCount(gigs: readonly ListedGig[], today: string): number {
  return gigs.filter(
    (gig) => gig.date >= today && gig.status !== "requested" && gig.status !== "declined",
  ).length;
}

export function playedCount(gigs: readonly ListedGig[], today: string): number {
  return gigs.filter((gig) => isOver(gig, today)).length;
}
