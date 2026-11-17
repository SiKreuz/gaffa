import { copyChecklistTemplate } from "#lib/checklist/server/checklist.service.js";
import { newId, positioned, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { addDefaultBackline } from "#lib/tech/server/tech.service.js";

import { defaultTimetable } from "../gig";
import type {
  GigBasicsInput,
  NewGigInput,
  SupportActInput,
  TimetableEntryInput,
} from "../gig.schema";
import type { GigDetail } from "../gig.types";
import { toSupportActRows, toTimetableRows } from "./gig.mapper";
import { linkVenueContacts } from "./gigContact.service";
import { toGigDetail } from "./gigDetail.mapper";
import { changeTour } from "./gigTour.service";

export type NewGig = Pick<GigBasicsInput, "title" | "date" | "venueId" | "answerBy"> &
  Partial<Pick<NewGigInput, "status">>;

async function replaceTimetable(tx: Tx, gigId: string, entries: TimetableEntryInput[]) {
  await tx.orm.TimetableEntry.where({ gigId }).deleteAll();
  await tx.orm.TimetableEntry.createAndCount(positioned({ gigId }, toTimetableRows(entries)));
}

export function createGig(db: Db, gig: NewGig): Promise<string> {
  return transaction(db, async (tx) => {
    const id = newId();
    await tx.orm.Gig.create({ id, ...gig });
    await replaceTimetable(tx, id, defaultTimetable);
    await addDefaultBackline(tx, id);
    await copyChecklistTemplate(tx, id);
    await linkVenueContacts(tx, id, gig.venueId);
    return id;
  });
}

export async function hasGig(tx: Tx, id: string): Promise<boolean> {
  return (await tx.orm.Gig.where({ id }).select("id").first()) !== null;
}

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

export function updateBasics(db: Db, id: string, input: GigBasicsInput): Promise<boolean> {
  return transaction(db, async (tx) => {
    const before = await tx.orm.Gig.where({ id })
      .select("tourId", "ownTravel", "venueId", "date", "answerBy")
      .first();
    if (!before) {
      return false;
    }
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
    return true;
  });
}

export type AnswerByResult = "updated" | "notFound" | "afterGig";

export function updateAnswerBy(
  db: Db,
  id: string,
  answerBy: string | null,
): Promise<AnswerByResult> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id }).select("date", "answerBy").first();
    if (gig === null) {
      return "notFound";
    }
    if (answerBy !== null && answerBy > gig.date) {
      return "afterGig";
    }
    const reminder = answerBy === gig.answerBy ? {} : { answerReminderSentAt: null };
    await tx.orm.Gig.where({ id }).update({ answerBy, ...reminder });
    return "updated";
  });
}

export function updateTimetable(
  db: Db,
  id: string,
  entries: TimetableEntryInput[],
): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!(await hasGig(tx, id))) {
      return false;
    }
    await replaceTimetable(tx, id, entries);
    return true;
  });
}

export function updateLineup(db: Db, gigId: string, acts: SupportActInput[]): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!(await hasGig(tx, gigId))) {
      return false;
    }
    await tx.orm.SupportAct.where({ gigId }).deleteAll();
    await tx.orm.SupportAct.createAndCount(positioned({ gigId }, toSupportActRows(acts)));
    return true;
  });
}

export function withDetail(db: Reader) {
  return db.orm.Gig.include("venue")
    .include("contacts", (link) => link.include("contact"))
    .include("cars", (link) => link.include("car"))
    .include("timetable")
    .include("supportActs")
    .include("backline")
    .include("presaleLinks")
    .include("soundEngineer", (engineer) => engineer.select("id", "name", "phone", "email"))
    .include("closedBy", (user) => user.select("name"))
    .include("lodgings", (lodging) => lodging.include("guests", (guest) => guest.select("userId")))
    .include("rsvps", (rsvp) =>
      rsvp
        .select("userId", "answer")
        .include("user", (user) => user.select("id"))
        .include("answeredBy", (user) => user.select("name")),
    )
    .include("tour", (tour) =>
      tour
        .select("id", "name", "petrolPrice", "dieselPrice")
        .include("cars", (link) => link.include("car"))
        .include("gigs", (stop) =>
          stop
            .select("id", "title", "date", "status")
            .include("venue", (venue) => venue.select("name", "city")),
        ),
    );
}

export async function getGig(db: Reader, id: string): Promise<GigDetail | undefined> {
  const gig = await withDetail(db).where({ id }).first();
  if (!gig) {
    return;
  }
  return toGigDetail(gig);
}
