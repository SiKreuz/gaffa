import { z } from "zod";

import type { ContactRole } from "#lib/enums.js";
import { festivalLabel } from "#lib/festival/festival.js";
import { dayText } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";

import { toRole } from "../contact";
import type { ContactInput } from "../contact.schema";
import {
  contactDetailSchema,
  contactListItemSchema,
  contactSchema,
  contactSummarySchema,
  gigContactSchema,
  rolesSchema,
} from "../contact.types";
import type {
  Contact,
  ContactDetail,
  ContactListItem,
  ContactSummary,
  GigContact,
} from "../contact.types";

type Assignments = {
  venues: { venueId: string }[];
  acts: { actId: string }[];
  festivals: { festivalId: string }[];
};
export type ContactRow = Scalars<Models.Contact> & Assignments;
type ContactSummaryRow = Pick<ContactRow, "id" | "name" | "phone" | "email" | "roles"> &
  Assignments;
type GigContactRow = Scalars<Models.GigContact> & { contact: ContactRow };

function toOwners({ venues, acts, festivals }: Assignments) {
  return [
    ...venues.map(({ venueId }) => ({ kind: "venue" as const, id: venueId })),
    ...acts.map(({ actId }) => ({ kind: "act" as const, id: actId })),
    ...festivals.map(({ festivalId }) => ({ kind: "festival" as const, id: festivalId })),
  ];
}

const storedRolesSchema = z.array(z.string());

export function toContactSummary(row: ContactSummaryRow): ContactSummary {
  return contactSummarySchema.parse({
    id: row.id,
    owners: toOwners(row),
    name: row.name,
    phone: row.phone,
    email: row.email,
    roles: toRoles(row.roles),
  });
}

export function toContact(row: ContactRow): Contact {
  return contactSchema.parse({ ...toContactSummary(row), notes: row.notes });
}

export function toGigContact(row: GigContactRow): GigContact {
  return gigContactSchema.parse({
    roles: toRoles(row.roles),
    contact: toContactSummary(row.contact),
  });
}

export function toRoles(column: string): ContactRole[] {
  const stored = storedRolesSchema.parse(JSON.parse(column));
  const known = stored.map((role) => toRole(role)).filter((role) => role !== undefined);
  return rolesSchema.parse([...new Set(known)]);
}

export function toRolesColumn(roles: ContactRole[]): string {
  return JSON.stringify(roles);
}

export function toContactRow(input: ContactInput) {
  return { ...input, roles: toRolesColumn(input.roles) };
}

type Named = { id: string; name: string } | null;
type NamedFestival = { id: string; name: string; startDate: Temporal.PlainDate } | null;
type NamedAssignments = {
  venues: { venue: Named }[];
  acts: { act: Named }[];
  festivals: { festival: NamedFestival }[];
};
type ContactListRow = Scalars<Models.Contact> & NamedAssignments;
type ContactGigRow = {
  gig: Pick<Scalars<Models.Gig>, "id" | "title" | "date" | "status"> | null;
};

function toAssignments({ venues, acts, festivals }: NamedAssignments) {
  return [
    ...venues.flatMap(({ venue }) => (venue ? [{ kind: "venue" as const, ...venue }] : [])),
    ...acts.flatMap(({ act }) => (act ? [{ kind: "act" as const, ...act }] : [])),
    ...festivals.flatMap(({ festival }) =>
      festival
        ? [
            {
              kind: "festival" as const,
              id: festival.id,
              name: festivalLabel({ ...festival, startDate: dayText(festival.startDate) }),
            },
          ]
        : [],
    ),
  ];
}

export function toContactListItem(row: ContactListRow): ContactListItem {
  const assignments = toAssignments(row);
  return contactListItemSchema.parse({
    id: row.id,
    owners: assignments.map(({ kind, id }) => ({ kind, id })),
    name: row.name,
    phone: row.phone,
    email: row.email,
    roles: toRoles(row.roles),
    assignments,
  });
}

export function toContactDetail(row: ContactListRow & { gigs: ContactGigRow[] }): ContactDetail {
  return contactDetailSchema.parse({
    ...toContactListItem(row),
    notes: row.notes,
    gigs: row.gigs
      .flatMap(({ gig }) => (gig ? [gig] : []))
      .toSorted((a, b) => Temporal.PlainDate.compare(b.date, a.date))
      .map((gig) => ({ ...gig, date: dayText(gig.date) })),
  });
}
