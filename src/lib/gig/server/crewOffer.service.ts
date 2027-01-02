import { or } from "@prisma/orm-sqlite/orm-client";

import type { RsvpAnswer } from "#lib/enums.js";
import { expectedPay } from "#lib/finance/expectedPay.js";
import { userIdSchema } from "#lib/ids.js";
import type { GigId, UserId } from "#lib/ids.js";
import { currentDay, now } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { byName } from "#lib/sort.js";
import { isCrew, listCrewWithAccount, listMembers } from "#lib/user/server/user.service.js";

import { crewOfferDetailSchema, crewReplySchema } from "../crewOffer.types";
import type {
  CrewGigLists,
  CrewOffer,
  CrewOfferDetail,
  CrewOfGig,
  CrewReply,
  CrewView,
  UnneededGig,
} from "../crewOffer.types";
import { byDateAndTitle } from "../gig";
import { isSoundEngineerOf, listCrewGigs } from "./crewGig.service";
import { toCrewOffer, toUnneededGig } from "./crewOffer.mapper";
import { getGig } from "./gig.service";
import { answerableGigs, hasEngineer, offeredGigs, openOffers } from "./openOffers";
import type { AnswerResult } from "./rsvp.service";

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
    .select("id", "title", "date", "status")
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

export async function countUnansweredOffers(
  db: Reader,
  userId: UserId,
  today = currentDay(),
): Promise<number> {
  const offers = await openOffers(db, today)
    .where((gig) => gig.crewAnswers.none({ userId }))
    .select("id")
    .all();
  return offers.length;
}

export async function getCrewOffer(
  db: Db,
  { gigId, userId }: CrewOfGig,
  today = currentDay(),
): Promise<CrewOfferDetail | undefined> {
  const [row, gig, members, settings] = await Promise.all([
    offerRows(db, userId, today).where({ id: gigId }).first(),
    getGig(db, gigId),
    listMembers(db),
    getSettings(db),
  ]);
  if (row === null || gig === undefined) {
    return undefined;
  }
  return crewOfferDetailSchema.parse({
    ...toCrewOffer(row),
    expectedPay: expectedPay(gig, { engineerId: userId, members, settings }),
  });
}

export async function listUnneededGigs(
  db: Reader,
  userId: UserId,
  today = currentDay(),
): Promise<UnneededGig[]> {
  const rows = await offeredGigs(db)
    .where((gig) => gig.date.gte(today))
    .where((gig) => gig.crewAnswers.some({ userId, answer: "yes" }))
    .where((gig) => gig.engineers.none({ userId }))
    .where((gig) =>
      or(gig.houseEngineer.eq(true), hasEngineer(gig), gig.status.in(["declined", "cancelled"])),
    )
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

export async function listCrewReplies(
  db: Reader,
  gigId: GigId,
  today = currentDay(),
): Promise<CrewReply[]> {
  const gig = await answerableGigs(db, today)
    .where({ id: gigId })
    .select("id")
    .include("crewAnswers", (given) => given.select("userId", "answer"))
    .include("engineers", (link) =>
      link.select("userId").include("user", (engineer) => engineer.select("id", "name")),
    )
    .first();
  if (gig === null) {
    return [];
  }
  const answers = new Map(gig.crewAnswers.map(({ userId, answer }) => [userId, answer]));
  const crew = await listCrewWithAccount(db);
  const answeredOutsideCrew = gig.engineers.flatMap(({ user }) =>
    user !== null && answers.has(user.id) && !crew.some(({ id }) => id === user.id) ? [user] : [],
  );
  return [...crew, ...answeredOutsideCrew]
    .toSorted(byName)
    .map(({ id, name }) => crewReplySchema.parse({ id, name, answer: answers.get(id) ?? null }));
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
    if (!(await isCrew(tx, own.userId))) {
      return "notFound";
    }
    const answerable = await answerableGigs(tx, today)
      .where({ id: own.gigId })
      .select("id")
      .first();
    if (answerable === null || (await crewView(tx, own, today)) === undefined) {
      return "closed";
    }
    await tx.orm.CrewAnswer.where(own).deleteFirst();
    await tx.orm.CrewAnswer.create({ ...own, answer, answeredAt: now() });
    return "answered";
  });
}

export async function engineersOut(db: Reader, gigId: GigId): Promise<Set<UserId>> {
  const rows = await db.orm.CrewAnswer.where({ gigId, answer: "no" }).select("userId").all();
  return new Set(rows.map(({ userId }) => userIdSchema.parse(userId)));
}
