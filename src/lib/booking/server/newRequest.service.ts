import { findActByName, findOrInsertAct } from "#lib/act/server/act.service.js";
import { belongsTo } from "#lib/contact/contact.js";
import type { ContactSummary } from "#lib/contact/contact.types.js";
import { getContact } from "#lib/contact/server/contact.service.js";
import { insertGig } from "#lib/gig/server/gig.service.js";
import { dropOtherBookers, linkAsBooker } from "#lib/gig/server/gigContact.service.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { findOrInsertVenue, findVenueByName } from "#lib/venue/server/venue.service.js";

import { requestStart, requestTitle } from "../booking";
import type { NewRequestInput } from "../booking.schema";

type Requester = { userId: string; today: string };

type NewRequestRefusal = "pastDate" | "foreignContact";

type Named = { id: string; name: string };

type Request = Omit<NewRequestInput, "venueName" | "actName" | "contactId" | "dates"> &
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

type Asked = Pick<NewRequestInput, "to" | "venueName" | "actName">;

async function belongsToCounterpart(db: Reader, contact: ContactSummary, asked: Asked) {
  const known =
    asked.to === "act"
      ? await findActByName(db, asked.actName)
      : await findVenueByName(db, asked.venueName);
  return known !== undefined && belongsTo(contact, { kind: asked.to, id: known.id });
}

async function askedContact(db: Reader, contactId: string | null, asked: Asked) {
  if (contactId === null) {
    return;
  }
  const contact = await getContact(db, contactId);
  return contact !== undefined && (await belongsToCounterpart(db, contact, asked))
    ? contact
    : "foreignContact";
}

export function createRequests(
  db: Db,
  { to, venueName, actName, contactId, dates, ...terms }: NewRequestInput,
  requester: Requester,
): Promise<string[] | NewRequestRefusal> {
  if (dates.some((date) => date < requester.today)) {
    return Promise.resolve("pastDate");
  }
  return transaction(db, async (tx) => {
    const contact = await askedContact(tx, contactId, { to, venueName, actName });
    if (contact === "foreignContact") {
      return contact;
    }
    const act = to === "act" ? await findOrInsertAct(tx, actName) : null;
    const venue = venueName === "" ? null : await findOrInsertVenue(tx, venueName);
    const ids: string[] = [];
    for (const date of dates) {
      // oxlint-disable-next-line no-await-in-loop -- writes on one transaction connection run in order
      ids.push(await insertRequest(tx, date, { ...terms, ...requester, to, venue, act, contact }));
    }
    return ids;
  });
}
