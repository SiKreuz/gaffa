import type { ContactSummary } from "#lib/contact/contact.types.js";
import { festivalLabel } from "#lib/festival/festival.js";
import { festivalSpan } from "#lib/festival/server/festival.service.js";
import type { FestivalSpan } from "#lib/festival/server/festival.service.js";
import type { GigId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";

import { dealColumns, stageColumns } from "../newGig";
import type { Creator } from "../newGig";
import type { NewGigInput } from "../newGig.schema";
import { askedContact } from "./gigContact.service";
import { insertNewGig, tourRefusal } from "./gigInsert.service";
import type { TourRefusal } from "./gigInsert.service";

type FestivalRefusal =
  | "foreignContact"
  | "unknownFestival"
  | "festivalOver"
  | "dayOutsideFestival"
  | TourRefusal;

type Day = { date: string; openUntil: string | null };

type Planned = { gig: NewGigInput; creator: Creator; festival: FestivalSpan };

function daysOf({ gig, festival }: Pick<Planned, "gig" | "festival">): Day[] {
  if (gig.stage === "requested") {
    return [{ date: festival.startDate, openUntil: festival.endDate }];
  }
  return gig.dates.map(({ date }) => ({ date, openUntil: null }));
}

function insertDay(
  tx: Tx,
  { date, openUntil }: Day,
  { gig, creator, festival }: Planned,
  booker: ContactSummary | undefined,
): Promise<GigId> {
  return insertNewGig(
    tx,
    {
      title: gig.title || festivalLabel(festival),
      date,
      openUntil,
      venueId: festival.venueId,
      type: "festival",
      festivalId: festival.id,
      notes: gig.note,
      ...dealColumns(gig),
      ...stageColumns(gig, creator, openUntil ?? date),
    },
    booker,
  );
}

function festivalRefusal({ gig, creator, festival }: Planned): FestivalRefusal | undefined {
  if (gig.stage === "requested" && festival.endDate < creator.today) {
    return "festivalOver";
  }
  const outside = gig.dates.some(
    ({ date }) => date < festival.startDate || date > festival.endDate,
  );
  return outside ? "dayOutsideFestival" : undefined;
}

export function createFestivalGigs(
  db: Db,
  gig: NewGigInput,
  creator: Creator,
): Promise<GigId[] | FestivalRefusal> {
  return transaction(db, async (tx) => {
    const festival = gig.festivalId === null ? undefined : await festivalSpan(tx, gig.festivalId);
    if (festival === undefined) {
      return "unknownFestival";
    }
    const planned = { gig, creator, festival };
    const refusal = festivalRefusal(planned) ?? (await tourRefusal(tx, gig.tourId));
    if (refusal !== undefined) {
      return refusal;
    }
    const booker = await askedContact(tx, gig.contactId, { kind: "festival", id: festival.id });
    if (booker === "foreignContact") {
      return booker;
    }
    const ids: GigId[] = [];
    for (const day of daysOf(planned)) {
      // oxlint-disable-next-line no-await-in-loop -- writes on one transaction connection run in order
      ids.push(await insertDay(tx, day, planned, booker));
    }
    return ids;
  });
}
