import { actName } from "#lib/act/server/act.service.js";
import { askedOwner, requestTitle } from "#lib/booking/booking.js";
import type { ContactOwner, ContactSummary } from "#lib/contact/contact.types.js";
import type { ActId, GigId, VenueId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { venueName } from "#lib/venue/server/venue.service.js";

import { dealColumns, refusesAnswerBy, refusesPastDate, stageColumns } from "../newGig";
import type { Creator, NewGigRefusal } from "../newGig";
import type { NewGigInput } from "../newGig.schema";
import { createFestivalGigs } from "./festivalGigCreation.service";
import { askedContact } from "./gigContact.service";
import { insertNewGig, tourRefusal } from "./gigInsert.service";

type Named<Id extends string> = { id: Id; name: string };

type Stop = { date: string; venue: Named<VenueId> | null };

type Counterparts = { act: Named<ActId> | null; stops: Stop[] };

type Planned = { gig: NewGigInput; creator: Creator; act: Named<ActId> | null };

function insertStop(
  tx: Tx,
  { date, venue }: Stop,
  { gig, creator, act }: Planned,
  booker: ContactSummary | undefined,
): Promise<GigId> {
  return insertNewGig(
    tx,
    {
      title: requestTitle({ title: gig.title, act, venue }),
      date,
      venueId: venue?.id ?? null,
      type: gig.type,
      headlinerId: act?.id ?? null,
      notes: gig.note,
      ...dealColumns(gig),
      ...stageColumns(gig, creator, date),
    },
    booker,
  );
}

async function named<Id extends string>(
  id: Id | null,
  nameOf: (id: Id) => Promise<string | undefined>,
): Promise<Named<Id> | null | undefined> {
  if (id === null) {
    return null;
  }
  const name = await nameOf(id);
  return name === undefined ? undefined : { id, name };
}

async function stopsOf(db: Reader, dates: NewGigInput["dates"]): Promise<Stop[] | "unknownVenue"> {
  const stops: Stop[] = [];
  for (const { date, venueId } of dates) {
    // oxlint-disable-next-line no-await-in-loop -- reads on one transaction connection run in order
    const venue = await named(venueId, (id) => venueName(db, id));
    if (venue === undefined) {
      return "unknownVenue";
    }
    stops.push({ date, venue });
  }
  return stops;
}

async function counterparts(
  db: Reader,
  { actId, dates }: Pick<NewGigInput, "actId" | "dates">,
): Promise<Counterparts | "unknownVenue" | "unknownAct"> {
  const act = await named(actId, (id) => actName(db, id));
  if (act === undefined) {
    return "unknownAct";
  }
  const stops = await stopsOf(db, dates);
  return typeof stops === "string" ? stops : { act, stops };
}

function ownerOf(to: NewGigInput["to"], { act, stops }: Counterparts): ContactOwner | null {
  const venueId = stops[0]?.venue?.id ?? null;
  return askedOwner(to, { venueId, actId: act?.id ?? null, festivalId: null });
}

function createVenueGigs(db: Db, gig: NewGigInput, creator: Creator) {
  return transaction(db, async (tx): Promise<GigId[] | NewGigRefusal> => {
    const found = await counterparts(tx, gig);
    if (typeof found === "string") {
      return found;
    }
    const refusal = await tourRefusal(tx, gig.tourId);
    if (refusal !== undefined) {
      return refusal;
    }
    const booker = await askedContact(tx, gig.contactId, ownerOf(gig.to, found));
    if (booker === "foreignContact") {
      return booker;
    }
    const ids: GigId[] = [];
    for (const stop of found.stops) {
      // oxlint-disable-next-line no-await-in-loop -- writes on one transaction connection run in order
      ids.push(await insertStop(tx, stop, { gig, creator, act: found.act }, booker));
    }
    return ids;
  });
}

export function createGigs(
  db: Db,
  gig: NewGigInput,
  creator: Creator,
): Promise<GigId[] | NewGigRefusal> {
  if (refusesPastDate(gig, creator.today)) {
    return Promise.resolve("pastDate");
  }
  if (refusesAnswerBy(gig, creator.today)) {
    return Promise.resolve("pastAnswerBy");
  }
  return gig.to === "festival"
    ? createFestivalGigs(db, gig, creator)
    : createVenueGigs(db, gig, creator);
}
