import { datedText } from "#lib/gig/server/dated.js";
import { gigChoices } from "#lib/gig/server/gigChoice.service.js";
import { lastDay } from "#lib/gig/status.js";
import { gigIdSchema, tourIdSchema } from "#lib/ids.js";
import { dayText } from "#lib/server/clock.js";
import type { Reader } from "#lib/server/db.js";

import type { FinanceTask } from "../finance.types";
import { financeTasks } from "../tasks";
import type { PlayedGig } from "../tasks";
import { openTodoCount } from "./todoCount.service";

const lookBackDays = 120;

async function playedGigs(db: Reader, today: Temporal.PlainDate): Promise<PlayedGig[]> {
  const rows = await db.orm.Gig.where({ status: "confirmed" })
    .where((gig) => gig.date.gte(today.subtract({ days: lookBackDays })))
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
        date: dayText(row.date),
        lastDay: lastDay(datedText(row)),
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

export async function listFinanceTasks(
  db: Reader,
  today: Temporal.PlainDate,
): Promise<FinanceTask[]> {
  const [gigs, openTodo] = await Promise.all([playedGigs(db, today), openTodoCount(db)]);
  return financeTasks({ gigs, openTodo }, dayText(today));
}
