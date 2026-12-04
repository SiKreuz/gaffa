import type { ContactSummary } from "#lib/contact/contact.types.js";
import { dayText } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";

import { actDetailSchema, actGigSchema, actSchema, actSummarySchema } from "../act.types";
import type { Act, ActDetail, ActGig, ActSummary } from "../act.types";

type ActRow = Scalars<Models.Act>;
type ActSummaryRow = Pick<ActRow, "id" | "name" | "city">;
type ActGigRow = Pick<Scalars<Models.Gig>, "id" | "title" | "date" | "status"> & {
  venue: Pick<Scalars<Models.Venue>, "name" | "city"> | null;
};

function toAct(row: ActRow): Act {
  return actSchema.parse({
    id: row.id,
    name: row.name,
    city: row.city,
    link: row.link,
    notes: row.notes,
  });
}

export function toActSummary(row: ActSummaryRow): ActSummary {
  return actSummarySchema.parse({ id: row.id, name: row.name, city: row.city });
}

function toActGig(row: ActGigRow): ActGig {
  return actGigSchema.parse({
    id: row.id,
    title: row.title,
    date: dayText(row.date),
    status: row.status,
    venue: row.venue && { name: row.venue.name, city: row.venue.city },
  });
}

const latestFirst = (a: ActGigRow, b: ActGigRow) => Temporal.PlainDate.compare(b.date, a.date);

type ActRelations = { contacts: ContactSummary[]; headlined: ActGigRow[]; supported: ActGigRow[] };

export function toActDetail(row: ActRow, relations: ActRelations): ActDetail {
  return actDetailSchema.parse({
    ...toAct(row),
    contacts: relations.contacts,
    headlined: relations.headlined.toSorted(latestFirst).map((gig) => toActGig(gig)),
    supported: relations.supported.toSorted(latestFirst).map((gig) => toActGig(gig)),
  });
}
