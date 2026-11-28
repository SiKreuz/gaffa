import { actName } from "#lib/act/server/act.service.js";
import { belongsTo } from "#lib/contact/contact.js";
import type { ContactOwner, ContactSummary } from "#lib/contact/contact.types.js";
import { getContact } from "#lib/contact/server/contact.service.js";
import { insertGig } from "#lib/gig/server/gig.service.js";
import { dropOtherBookers, linkAsBooker } from "#lib/gig/server/gigContact.service.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { venueName } from "#lib/venue/server/venue.service.js";

import { requestStart, requestTitle } from "../booking";
import type { NewRequestInput } from "../booking.schema";

export type Requester = { userId: string; today: string };

type NewRequestRefusal = "pastDate" | "foreignContact" | "unknownVenue" | "unknownAct";

type Named = { id: string; name: string };

type Request = Omit<NewRequestInput, "venueId" | "actId" | "festivalId" | "contactId" | "dates"> &
  Requester & {
    venue: Named | null;
    act: Named | null;
    contact: ContactSummary | undefined;
  };

async function insertRequest(tx: Tx, date: string, request: Request): Promise<string> {
  const { venue, act, contact, userId, today, followUpWeeks, dealType, fee, note } = request;
  const id = await insertGig(tx, {
    title: requestTitle(request),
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

type Counterparts = { venue: Named | null; act: Named | null };

async function named(
  id: string | null,
  nameOf: (id: string) => Promise<string | undefined>,
): Promise<Named | null | undefined> {
  if (id === null) {
    return null;
  }
  const name = await nameOf(id);
  return name === undefined ? undefined : { id, name };
}

async function counterparts(
  db: Reader,
  { venueId, actId }: Pick<NewRequestInput, "venueId" | "actId">,
): Promise<Counterparts | "unknownVenue" | "unknownAct"> {
  const act = await named(actId, (id) => actName(db, id));
  if (act === undefined) {
    return "unknownAct";
  }
  const venue = await named(venueId, (id) => venueName(db, id));
  return venue === undefined ? "unknownVenue" : { venue, act };
}

export async function askedContact(
  db: Reader,
  contactId: string | null,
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

function ownerOf(to: NewRequestInput["to"], { venue, act }: Counterparts): ContactOwner | null {
  const asked = to === "act" ? act : venue;
  return asked === null ? null : { kind: to, id: asked.id };
}

export function createRequests(
  db: Db,
  request: NewRequestInput,
  requester: Requester,
): Promise<string[] | NewRequestRefusal> {
  const { to, venueId, actId, contactId, dates, festivalId: _festivalId, ...terms } = request;
  if (dates.some((date) => date < requester.today)) {
    return Promise.resolve("pastDate");
  }
  return transaction(db, async (tx) => {
    const found = await counterparts(tx, { venueId, actId });
    if (typeof found === "string") {
      return found;
    }
    const contact = await askedContact(tx, contactId, ownerOf(to, found));
    if (contact === "foreignContact") {
      return contact;
    }
    const ids: string[] = [];
    for (const date of dates) {
      // oxlint-disable-next-line no-await-in-loop -- writes on one transaction connection run in order
      ids.push(await insertRequest(tx, date, { ...terms, ...requester, to, ...found, contact }));
    }
    return ids;
  });
}
