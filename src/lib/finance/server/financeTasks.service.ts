import { addDays } from "#lib/format.js";
import { gigChoices } from "#lib/gig/server/gigChoice.service.js";
import { lastDay } from "#lib/gig/status.js";
import { gigIdSchema, tourIdSchema } from "#lib/ids.js";
import type { Reader } from "#lib/server/db.js";

import type { FinanceTask } from "../finance.types";
import { balances } from "../payouts";
import { financeTasks } from "../tasks";
import type { PlayedGig } from "../tasks";
import { listPayouts } from "./payout.service";

const lookBackDays = 120;

async function playedGigs(db: Reader, today: string): Promise<PlayedGig[]> {
  const rows = await db.orm.Gig.where({ status: "confirmed" })
    .where((gig) => gig.date.gte(addDays(today, 0 - lookBackDays)))
    .select("id", "date", "openUntil", "tourId", "settledAt")
    .all();
  const tourIds = rows.flatMap((row) => (row.tourId === null ? [] : [row.tourId]));
  const [choices, tours] = await Promise.all([
    gigChoices(
      db,
      rows.map((row) => gigIdSchema.parse(row.id)),
    ),
    db.orm.Tour.where((tour) => tour.id.in(tourIds))
      .select("id", "name", "settledAt")
      .all(),
  ]);
  const toursById = new Map(tours.map((tour) => [tour.id, tour]));
  return rows.flatMap((row) => {
    const choice = choices.find((gig) => gig.id === row.id);
    const tour = row.tourId === null ? undefined : toursById.get(row.tourId);
    if (choice === undefined) {
      return [];
    }
    return [
      {
        id: choice.id,
        title: choice.title,
        date: row.date,
        lastDay: lastDay(row),
        city: choice.venue?.city ?? null,
        settled: row.settledAt !== null,
        tour:
          tour === undefined
            ? null
            : {
                id: tourIdSchema.parse(tour.id),
                name: tour.name,
                settled: tour.settledAt !== null,
              },
      },
    ];
  });
}

export async function listFinanceTasks(db: Reader, today: string): Promise<FinanceTask[]> {
  const [gigs, payouts] = await Promise.all([playedGigs(db, today), listPayouts(db, new Date())]);
  return financeTasks({ gigs, openPayouts: balances(payouts.open).length }, today);
}
