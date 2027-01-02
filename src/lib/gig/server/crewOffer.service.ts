import { or } from "@prisma/orm-sqlite/orm-client";

import type { RsvpAnswer } from "#lib/enums.js";
import { userIdSchema } from "#lib/ids.js";
import type { GigId, UserId } from "#lib/ids.js";
import { currentDay, now } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { isCrew } from "#lib/user/server/user.service.js";

import type { CrewGigLists, CrewOffer, CrewView, UnneededGig } from "../crewOffer.types";
import { byDateAndTitle } from "../gig";
import { isSoundEngineerOf, listCrewGigs } from "./crewGig.service";
import { toCrewOffer, toUnneededGig } from "./crewOffer.mapper";
import { answerableGigs, openOffers } from "./openOffers";
import type { AnswerResult } from "./rsvp.service";

type CrewOfGig = { gigId: GigId; userId: UserId };

export async function crewView(
  db: Reader,
  { gigId, userId }: CrewOfGig,
  today = currentDay(),
): Promise<CrewView | undefined> {
  if (await isSoundEngineerOf(db, gigId, userId)) {
    return "full";
  }
  const offer = await openOffers(db, today).where({ id: gigId }).select("id").first();
  return offer === null ? undefined : "offer";
}

function offerRows(db: Reader, userId: UserId, today: Temporal.PlainDate) {
  return openOffers(db, today)
    .select("id", "title", "date")
    .include("venue", (venue) => venue.select("name", "city"))
    .include("timetable", (entry) => entry.select("position", "kind", "start"))
    .include("crewAnswers", (given) => given.where({ userId }).select("answer"));
}

export async function listCrewOffers(
  db: Reader,
  userId: UserId,
  today = currentDay(),
): Promise<CrewOffer[]> {
  const rows = await offerRows(db, userId, today).all();
  return rows.map((row) => toCrewOffer(row)).toSorted(byDateAndTitle);
}

export async function getCrewOffer(
  db: Reader,
  { gigId, userId }: CrewOfGig,
  today = currentDay(),
): Promise<CrewOffer | undefined> {
  const row = await offerRows(db, userId, today).where({ id: gigId }).first();
  return row === null ? undefined : toCrewOffer(row);
}

export async function listUnneededGigs(
  db: Reader,
  userId: UserId,
  today = currentDay(),
): Promise<UnneededGig[]> {
  const rows = await answerableGigs(db, today)
    .where((gig) => gig.crewAnswers.some({ userId, answer: "yes" }))
    .where((gig) => gig.engineers.none({ userId }))
    .where((gig) => or(gig.houseEngineer.eq(true), gig.engineers.some()))
    .select("id", "title", "date")
    .include("venue", (venue) => venue.select("name", "city"))
    .all();
  return rows.map((row) => toUnneededGig(row)).toSorted(byDateAndTitle);
}

export async function crewGigLists(db: Reader, userId: UserId): Promise<CrewGigLists> {
  const [gigs, offers, unneeded] = await Promise.all([
    listCrewGigs(db, userId),
    listCrewOffers(db, userId),
    listUnneededGigs(db, userId),
  ]);
  return { gigs, offers, unneeded };
}

export type CrewAnswer = { userId: UserId; answer: RsvpAnswer };

export async function listCrewAnswers(db: Reader, gigId: GigId): Promise<CrewAnswer[]> {
  const rows = await db.orm.CrewAnswer.where({ gigId }).select("userId", "answer").all();
  return rows.map(({ userId, answer }) => ({ userId: userIdSchema.parse(userId), answer }));
}

export async function ownCrewAnswer(
  db: Reader,
  { gigId, userId }: CrewOfGig,
  today = currentDay(),
): Promise<{ answer: RsvpAnswer | null } | null> {
  const gig = await answerableGigs(db, today)
    .where({ id: gigId })
    .select("id")
    .include("crewAnswers", (given) => given.where({ userId }).select("answer"))
    .first();
  return gig && { answer: gig.crewAnswers[0]?.answer ?? null };
}

export function answerAsCrew(
  db: Db,
  { answer, ...own }: CrewOfGig & { answer: RsvpAnswer },
  today = currentDay(),
): Promise<AnswerResult> {
  return transaction(db, async (tx) => {
    if (!(await isCrew(tx, own.userId)) || (await crewView(tx, own, today)) === undefined) {
      return "notFound";
    }
    const answerable = answerableGigs(tx, today).where({ id: own.gigId });
    if ((await answerable.select("id").first()) === null) {
      return "closed";
    }
    await tx.orm.CrewAnswer.where(own).deleteFirst();
    await tx.orm.CrewAnswer.create({ ...own, answer, answeredAt: now() });
    return "answered";
  });
}

export async function clearCrewAnswers(
  tx: Tx,
  gigIds: readonly GigId[],
  userId: UserId,
): Promise<void> {
  await tx.orm.CrewAnswer.where({ userId })
    .where((given) => given.gigId.in([...gigIds]))
    .deleteAll();
}
