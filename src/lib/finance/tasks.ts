import { addDays } from "#lib/format.js";
import type { GigId, TourId } from "#lib/ids.js";

import { financeTaskSchema } from "./finance.types";
import type { FinanceTask } from "./finance.types";

export type PlayedGig = {
  id: GigId;
  title: string;
  date: string;
  lastDay: string;
  city: string | null;
  settled: boolean;
  tour: { id: TourId; name: string; settled: boolean } | null;
};

const remindDays = 90;

type OnTour = PlayedGig & { tour: NonNullable<PlayedGig["tour"]> };

const isOnTour = (gig: PlayedGig): gig is OnTour => gig.tour !== null;

function settleGigTask({ id, title, date, city }: PlayedGig): FinanceTask {
  return financeTaskSchema.parse({
    id: `settleGig:${id}`,
    kind: "settleGig",
    dueDate: null,
    level: "soon",
    gig: { id, title, date, city },
  });
}

function tourTasks(gigs: readonly OnTour[], due: (lastDay: string) => boolean): FinanceTask[] {
  const lastDays = new Map<TourId, { tour: OnTour["tour"]; lastDay: string }>();
  for (const { tour, lastDay } of gigs) {
    const latest = lastDays.get(tour.id)?.lastDay ?? lastDay;
    lastDays.set(tour.id, { tour, lastDay: latest > lastDay ? latest : lastDay });
  }
  return [...lastDays.values()]
    .filter(({ tour, lastDay }) => !tour.settled && due(lastDay))
    .map(({ tour }) =>
      financeTaskSchema.parse({
        id: `settleTour:${tour.id}`,
        kind: "settleTour",
        dueDate: null,
        level: "soon",
        gig: null,
        tour: { id: tour.id, name: tour.name },
      }),
    );
}

function payoutsTask(people: number): FinanceTask[] {
  if (people === 0) {
    return [];
  }
  return [
    financeTaskSchema.parse({
      id: "payouts",
      kind: "payouts",
      dueDate: null,
      level: "soon",
      gig: null,
      people,
    }),
  ];
}

export function financeTasks(
  { gigs, openPayouts }: { gigs: readonly PlayedGig[]; openPayouts: number },
  today: string,
): FinanceTask[] {
  const since = addDays(today, 0 - remindDays);
  const due = (lastDay: string) => lastDay < today && lastDay >= since;
  const alone = gigs.filter((gig) => gig.tour === null && !gig.settled && due(gig.lastDay));
  return [
    ...alone.map((gig) => settleGigTask(gig)),
    ...tourTasks(
      gigs.filter((gig) => isOnTour(gig)),
      due,
    ),
    ...payoutsTask(openPayouts),
  ];
}
