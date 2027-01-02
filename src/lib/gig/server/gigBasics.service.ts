import { hasAct } from "#lib/act/server/act.service.js";
import { festivalSpan } from "#lib/festival/server/festival.service.js";
import { actIdSchema, festivalIdSchema, tourIdSchema, venueIdSchema } from "#lib/ids.js";
import type { ActId, FestivalId, GigId, TourId, VenueId } from "#lib/ids.js";
import { currentDay, dayText, toDay } from "#lib/server/clock.js";
import type { Models, Scalars, Tx } from "#lib/server/db.js";
import { hasTour } from "#lib/tour/server/tour.service.js";
import { hasVenue } from "#lib/venue/server/venue.service.js";

import type { GigBasicsInput } from "../gig.schema";
import { canLeaveDayOpen, keptFollowUp, lastDay, requestDays } from "../status";
import { askCrewAgainIfMoved } from "./crewAnswers.service";
import { actOwner, festivalOwner, relinkContacts, venueOwner } from "./gigContact.service";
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

function thawedEstimate(input: Basics) {
  return lastDay(input) < dayText(currentDay())
    ? {}
    : { plannedIncome: null, plannedTravel: null, plannedPeople: null, plannedAt: null };
}

type StoredRow = Pick<
  Scalars<Models.Gig>,
  | "tourId"
  | "ownTravel"
  | "venueId"
  | "headlinerId"
  | "festivalId"
  | "openUntil"
  | "date"
  | "answerBy"
  | "requestedAt"
  | "followUpOn"
  | "status"
>;

type DayColumn = "date" | "openUntil" | "answerBy" | "requestedAt" | "followUpOn";

type StoredBasics = Omit<
  StoredRow,
  "tourId" | "venueId" | "headlinerId" | "festivalId" | DayColumn
> & {
  tourId: TourId | null;
  venueId: VenueId | null;
  headlinerId: ActId | null;
  festivalId: FestivalId | null;
  date: string;
  openUntil: string | null;
  answerBy: string | null;
  requestedAt: string | null;
  followUpOn: string | null;
};

function storedBasics(row: StoredRow): StoredBasics {
  return {
    ...row,
    tourId: tourIdSchema.nullable().parse(row.tourId),
    venueId: venueIdSchema.nullable().parse(row.venueId),
    headlinerId: actIdSchema.nullable().parse(row.headlinerId),
    festivalId: festivalIdSchema.nullable().parse(row.festivalId),
    date: dayText(row.date),
    openUntil: dayText(row.openUntil),
    answerBy: dayText(row.answerBy),
    requestedAt: dayText(row.requestedAt),
    followUpOn: dayText(row.followUpOn),
  };
}

type Basics = Omit<GigBasicsInput, "dayOpen"> & Pick<StoredBasics, "openUntil">;

async function writeBasics(tx: Tx, id: GigId, before: StoredBasics, input: Basics) {
  if (before.tourId !== input.tourId) {
    await changeTour(tx, id, before, input.tourId);
  }
  const { answerBy, ...fields } = { ...input, ...keptAnswerBy(input, before.answerBy) };
  await tx.orm.Gig.where({ id }).updateFirst({
    ...fields,
    date: toDay(fields.date),
    openUntil: toDay(fields.openUntil),
    ...(answerBy === undefined ? {} : { answerBy: toDay(answerBy) }),
    ...remindersToReset(before, { ...fields, answerBy }),
    ...thawedEstimate(input),
    followUpOn: toDay(
      keptFollowUp(before.followUpOn, { requestedAt: before.requestedAt, until: lastDay(input) }),
    ),
  });
  await askCrewAgainIfMoved(tx, id, before, input);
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
  if (before.festivalId !== input.festivalId) {
    await relinkContacts(tx, id, {
      from: festivalOwner(before.festivalId),
      to: festivalOwner(input.festivalId),
    });
  }
}

async function existingHeadliner(tx: Tx, { type, headlinerId }: GigBasicsInput) {
  return type === "support" && headlinerId !== null && (await hasAct(tx, headlinerId))
    ? headlinerId
    : null;
}

async function existingFestival(tx: Tx, { type, festivalId }: GigBasicsInput) {
  if (type !== "festival" || festivalId === null) {
    return null;
  }
  return (await festivalSpan(tx, festivalId)) ?? null;
}

type VenueChoice = {
  before: Pick<StoredBasics, "venueId" | "festivalId">;
  input: GigBasicsInput;
  festival: { id: FestivalId; venueId: VenueId | null } | null;
};

async function festivalVenue(tx: Tx, { before, input, festival }: VenueChoice) {
  const posted = await existingVenue(tx, input.venueId);
  const left = before.festivalId === null ? null : await festivalSpan(tx, before.festivalId);
  const keptOldSite =
    festival !== null &&
    festival.id !== before.festivalId &&
    posted !== null &&
    posted === before.venueId &&
    posted === (left?.venueId ?? null);
  return keptOldSite ? festival.venueId : (posted ?? festival?.venueId ?? null);
}

async function existingVenue(tx: Tx, venueId: VenueId | null): Promise<VenueId | null> {
  return venueId !== null && (await hasVenue(tx, venueId)) ? venueId : null;
}

async function existingTour(tx: Tx, tourId: TourId | null): Promise<TourId | null> {
  return tourId !== null && (await hasTour(tx, tourId)) ? tourId : null;
}

export async function saveBasics(
  tx: Tx,
  id: GigId,
  row: StoredRow,
  input: GigBasicsInput,
): Promise<"saved" | "dayNotOpenable"> {
  const before = storedBasics(row);
  const { dayOpen, ...fields } = input;
  const festival = await existingFestival(tx, input);
  const festivalId = festival?.id ?? null;
  if (
    dayOpen === true &&
    !canLeaveDayOpen({ status: before.status, type: input.type, festivalId })
  ) {
    return "dayNotOpenable";
  }
  const basics = {
    ...fields,
    ...requestDays(before, { ...fields, dayOpen }, festival),
    venueId: await festivalVenue(tx, { before, input, festival }),
    headlinerId: await existingHeadliner(tx, input),
    festivalId,
    tourId: await existingTour(tx, input.tourId),
  };
  const tourIds = [before.tourId, basics.tourId];
  await keepingRoutesCurrent(tx, { id, tourIds }, () => writeBasics(tx, id, before, basics));
  return "saved";
}
