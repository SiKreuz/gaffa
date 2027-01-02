import { answerableGigs, hasEngineer } from "#lib/gig/server/openOffers.js";
import { dayText } from "#lib/server/clock.js";
import type { Reader } from "#lib/server/db.js";
import type { TravelSettings } from "#lib/travel/travel.js";

import { engineerOutTaskSchema } from "../booking.types";
import type { BookingTask, EngineerOutTask } from "../booking.types";
import { bookingTasks } from "../tasks";
import { listOptions } from "./booking.service";

async function engineersOut(db: Reader, today: Temporal.PlainDate): Promise<EngineerOutTask[]> {
  const gigs = await answerableGigs(db, today)
    .where((gig) => hasEngineer(gig))
    .where((gig) => gig.crewAnswers.some({ answer: "no" }))
    .select("id", "title", "date")
    .include("venue", (venue) => venue.select("city"))
    .include("engineers", (link) =>
      link.select("userId").include("user", (engineer) => engineer.select("name")),
    )
    .include("crewAnswers", (given) => given.where({ answer: "no" }).select("userId"))
    .all();
  return gigs.flatMap(({ engineers, crewAnswers, venue, ...gig }) => {
    const out = new Set(crewAnswers.map(({ userId }) => userId));
    const names = engineers.flatMap(({ userId, user }) =>
      user !== null && out.has(userId) ? [user.name] : [],
    );
    if (names.length === 0) {
      return [];
    }
    return engineerOutTaskSchema.parse({
      id: `engineerOut:${gig.id}`,
      kind: "engineerOut",
      names: names.toSorted((a, b) => a.localeCompare(b)),
      dueDate: null,
      level: "soon",
      gig: { id: gig.id, title: gig.title, date: dayText(gig.date), city: venue?.city ?? null },
    });
  });
}

export async function listBookingTasks(
  db: Reader,
  settings: TravelSettings,
  today: Temporal.PlainDate,
): Promise<BookingTask[]> {
  const [options, out] = await Promise.all([
    listOptions(db, settings, today),
    engineersOut(db, today),
  ]);
  return [...bookingTasks(options, dayText(today)), ...out];
}
