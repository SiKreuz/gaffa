import { actName } from "#lib/act/server/act.service.js";
import { belongsTo } from "#lib/contact/contact.js";
import type { ContactOwner, ContactSummary } from "#lib/contact/contact.types.js";
import { getContact } from "#lib/contact/server/contact.service.js";
import { insertGig } from "#lib/gig/server/gig.service.js";
import { dropOtherBookers, linkAsBooker } from "#lib/gig/server/gigContact.service.js";
import type { ActId, ContactId, GigId, UserId, VenueId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { venueName } from "#lib/venue/server/venue.service.js";

import { askedOwner, requestStart, requestTitle } from "../booking";
import type { NewRequestInput } from "../booking.schema";

export type Requester = { userId: UserId; today: string };

type NewRequestRefusal = "pastDate" | "foreignContact" | "unknownVenue" | "unknownAct";

type Named<Id extends string> = { id: Id; name: string };

type Request = Omit<NewRequestInput, "venueId" | "actId" | "festivalId" | "contactId" | "dates"> &
  Requester & {
    act: Named<ActId> | null;
    contact: ContactSummary | undefined;
  };

type Stop = { date: string; venue: Named<VenueId> | null };

async function insertRequest(tx: Tx, { date, venue }: Stop, request: Request): Promise<GigId> {
  const { title, act, contact, userId, today, followUpWeeks, dealType, fee, note } = request;
  const id = await insertGig(tx, {
    title: requestTitle({ title, act, venue }),
    date,
    venueId: venue?.id ?? null,
    answerBy: null,
    status: "requested",
    requestedById: userId,
    requestTo: request.to,
    ...requestStart({ today, date, weeks: followUpWeeks }),
    dealType,
    fee,
    notes: note,
    ...(act ? { type: "support" as const, headlinerId: act.id } : {}),
  });
  await (contact ? linkAsBooker(tx, id, contact) : dropOtherBookers(tx, id, null));
  return id;
}

type Counterparts = { act: Named<ActId> | null; stops: Stop[] };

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

async function stopsOf(
  db: Reader,
  dates: NewRequestInput["dates"],
): Promise<Stop[] | "unknownVenue"> {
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
  { actId, dates }: Pick<NewRequestInput, "actId" | "dates">,
): Promise<Counterparts | "unknownVenue" | "unknownAct"> {
  const act = await named(actId, (id) => actName(db, id));
  if (act === undefined) {
    return "unknownAct";
  }
  const stops = await stopsOf(db, dates);
  return typeof stops === "string" ? stops : { act, stops };
}

export async function askedContact(
  db: Reader,
  contactId: ContactId | null,
  owner: ContactOwner | null,
) {
  if (contactId === null) {
    return;
  }
  const contact = await getContact(db, contactId);
  return contact !== undefined && owner !== null && belongsTo(contact, owner)
    ? contact
    : "foreignContact";
}

function ownerOf(to: NewRequestInput["to"], { act, stops }: Counterparts): ContactOwner | null {
  const venueId = stops[0]?.venue?.id ?? null;
  return askedOwner(to, { venueId, actId: act?.id ?? null, festivalId: null });
}

export function createRequests(
  db: Db,
  request: NewRequestInput,
  requester: Requester,
): Promise<GigId[] | NewRequestRefusal> {
  const {
    to,
    actId,
    contactId,
    dates,
    venueId: _venueId,
    festivalId: _festivalId,
    ...terms
  } = request;
  if (dates.some(({ date }) => date < requester.today)) {
    return Promise.resolve("pastDate");
  }
  return transaction(db, async (tx) => {
    const found = await counterparts(tx, { actId, dates });
    if (typeof found === "string") {
      return found;
    }
    const contact = await askedContact(tx, contactId, ownerOf(to, found));
    if (contact === "foreignContact") {
      return contact;
    }
    const asked = { ...terms, ...requester, to, act: found.act, contact };
    const ids: GigId[] = [];
    for (const stop of found.stops) {
      // oxlint-disable-next-line no-await-in-loop -- writes on one transaction connection run in order
      ids.push(await insertRequest(tx, stop, asked));
    }
    return ids;
  });
}
