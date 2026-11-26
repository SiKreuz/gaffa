import { hasAct } from "#lib/act/server/act.service.js";
import type { Models, Scalars, Tx } from "#lib/server/db.js";
import { hasTour } from "#lib/tour/server/tour.service.js";
import { hasVenue } from "#lib/venue/server/venue.service.js";

import type { GigBasicsInput } from "../gig.schema";
import { actOwner, relinkContacts, venueOwner } from "./gigContact.service";
import { changeTour, keepingRoutesCurrent } from "./gigTour.service";

function keptAnswerBy(input: GigBasicsInput, stored: string | null) {
  if (input.answerBy !== undefined || stored === null || stored <= input.date) {
    return {};
  }
  return { answerBy: input.date };
}

function remindersToReset(
  before: Pick<GigBasicsInput, "date"> & { answerBy: string | null },
  input: GigBasicsInput,
) {
  return {
    ...(before.date === input.date ? {} : { announcedAt: null }),
    ...(input.answerBy === undefined || input.answerBy === before.answerBy
      ? {}
      : { answerReminderSentAt: null }),
  };
}

type StoredBasics = Pick<
  Scalars<Models.Gig>,
  "tourId" | "ownTravel" | "venueId" | "headlinerId" | "date" | "answerBy"
>;

async function writeBasics(tx: Tx, id: string, before: StoredBasics, input: GigBasicsInput) {
  if (before.tourId !== input.tourId) {
    await changeTour(tx, id, before, input.tourId);
  }
  const answerBy = keptAnswerBy(input, before.answerBy);
  await tx.orm.Gig.where({ id }).update({
    ...input,
    ...answerBy,
    ...remindersToReset(before, { ...input, ...answerBy }),
  });
  if (before.venueId !== input.venueId) {
    await relinkContacts(tx, id, {
      from: venueOwner(before.venueId),
      to: venueOwner(input.venueId),
    });
  }
  if (before.headlinerId !== input.headlinerId) {
    await relinkContacts(tx, id, {
      from: actOwner(before.headlinerId),
      to: actOwner(input.headlinerId),
    });
  }
}

async function existingHeadliner(tx: Tx, { type, headlinerId }: GigBasicsInput) {
  return type === "support" && headlinerId !== null && (await hasAct(tx, headlinerId))
    ? headlinerId
    : null;
}

async function existingVenue(tx: Tx, venueId: string | null): Promise<string | null> {
  return venueId !== null && (await hasVenue(tx, venueId)) ? venueId : null;
}

async function existingTour(tx: Tx, tourId: string | null): Promise<string | null> {
  return tourId !== null && (await hasTour(tx, tourId)) ? tourId : null;
}

export async function saveBasics(
  tx: Tx,
  id: string,
  before: StoredBasics,
  input: GigBasicsInput,
): Promise<void> {
  const basics = {
    ...input,
    venueId: await existingVenue(tx, input.venueId),
    headlinerId: await existingHeadliner(tx, input),
    tourId: await existingTour(tx, input.tourId),
  };
  const tourIds = [before.tourId, basics.tourId];
  await keepingRoutesCurrent(tx, { id, tourIds }, () => writeBasics(tx, id, before, basics));
}
