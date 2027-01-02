import { copyPresaleLinks } from "#lib/deal/server/deal.service.js";
import { insertGig } from "#lib/gig/server/gig.service.js";
import { keepingRoutesCurrent } from "#lib/gig/server/gigTour.service.js";
import { lastDay } from "#lib/gig/status.js";
import { festivalIdSchema, userIdSchema, venueIdSchema } from "#lib/ids.js";
import type { GigId, TourId } from "#lib/ids.js";
import { dayText, toDay } from "#lib/server/clock.js";
import type { Models, Scalars, Tx } from "#lib/server/db.js";

type Acceptance = Partial<Pick<Scalars<Models.Gig>, "status" | "answerBy" | "venueAcceptedAt">>;

type AcceptedDays = {
  id: GigId;
  tourId: TourId | null;
  days: readonly string[];
  accept: (date: string) => Acceptance;
};

export function daysFit(
  gig: { date: string; openUntil: string | null },
  days: readonly string[],
  today: string,
): boolean {
  return (
    days.length > 0 &&
    new Set(days).size === days.length &&
    days.every((day) => day >= gig.date && day >= today && day <= lastDay(gig))
  );
}

const dealColumns = [
  "doorPercent",
  "costs",
  "rent",
  "deposit",
  "ticketPresale",
  "ticketDoor",
  "expectedAttendance",
  "dealNotes",
] as const;

async function copyDay(tx: Tx, sourceId: GigId, date: string): Promise<GigId> {
  const source = await tx.orm.Gig.where({ id: sourceId })
    .select(
      "title",
      "venueId",
      "festivalId",
      "type",
      "requestTo",
      "requestedAt",
      "requestedById",
      "followUpOn",
      "dealType",
      "fee",
      "notes",
      "houseEngineer",
      ...dealColumns,
    )
    .first();
  if (source === null) {
    throw new Error("The accepted request vanished");
  }
  const { doorPercent, costs, rent, deposit, ticketPresale, ticketDoor, ...basics } = source;
  const { expectedAttendance, dealNotes, houseEngineer, ...request } = basics;
  const id = await insertGig(tx, {
    ...request,
    venueId: venueIdSchema.nullable().parse(request.venueId),
    festivalId: festivalIdSchema.nullable().parse(request.festivalId),
    requestedById: userIdSchema.nullable().parse(request.requestedById),
    requestedAt: dayText(request.requestedAt),
    followUpOn: dayText(request.followUpOn),
    date,
    answerBy: null,
    status: "requested",
  });
  const deal = { doorPercent, costs, rent, deposit, ticketPresale, ticketDoor };
  const further = { expectedAttendance, dealNotes, houseEngineer };
  await tx.orm.Gig.where({ id }).updateFirst({ ...deal, ...further });
  await copyPresaleLinks(tx, sourceId, id);
  const links = await tx.orm.GigContact.where({ gigId: sourceId })
    .select("contactId", "roles")
    .all();
  await tx.orm.GigContact.where({ gigId: id }).deleteAll();
  if (links.length > 0) {
    await tx.orm.GigContact.createAndCount(links.map((link) => ({ ...link, gigId: id })));
  }
  return id;
}

export async function acceptDays(
  tx: Tx,
  { id, tourId, days, accept }: AcceptedDays,
): Promise<GigId[]> {
  const [first, ...rest] = days;
  if (first === undefined) {
    return [];
  }
  await keepingRoutesCurrent(tx, { id, tourIds: [tourId] }, () =>
    tx.orm.Gig.where({ id }).updateFirst({ date: toDay(first), openUntil: null, ...accept(first) }),
  );
  const accepted = [id];
  for (const date of rest) {
    // oxlint-disable-next-line no-await-in-loop -- writes on one transaction connection run in order
    const copy = await copyDay(tx, id, date);
    // oxlint-disable-next-line no-await-in-loop -- writes on one transaction connection run in order
    await tx.orm.Gig.where({ id: copy }).updateFirst(accept(date));
    accepted.push(copy);
  }
  return accepted;
}
