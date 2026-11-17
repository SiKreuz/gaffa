import type { Models, Scalars, Tx } from "#lib/server/db.js";
import { hasVenue } from "#lib/venue/server/venue.service.js";

import type { GigBasicsInput } from "../gig.schema";
import { linkVenueContacts } from "./gigContact.service";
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
  "tourId" | "ownTravel" | "venueId" | "date" | "answerBy"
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
    await linkVenueContacts(tx, id, input.venueId);
  }
}

async function existingVenue(tx: Tx, venueId: string | null): Promise<string | null> {
  return venueId !== null && (await hasVenue(tx, venueId)) ? venueId : null;
}

export async function saveBasics(
  tx: Tx,
  id: string,
  before: StoredBasics,
  input: GigBasicsInput,
): Promise<void> {
  const basics = { ...input, venueId: await existingVenue(tx, input.venueId) };
  const tourIds = [before.tourId, basics.tourId];
  await keepingRoutesCurrent(tx, { id, tourIds }, () => writeBasics(tx, id, before, basics));
}
