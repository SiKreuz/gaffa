import { z } from "zod";

import type { ContactRole } from "#lib/enums.js";
import type { Models, Scalars } from "#lib/server/db.js";

import { toRole } from "../contact";
import type { ContactInput } from "../contact.schema";
import {
  contactSchema,
  contactSummarySchema,
  gigContactSchema,
  rolesSchema,
} from "../contact.types";
import type { Contact, ContactOwner, ContactSummary, GigContact } from "../contact.types";

type Assignments = { venues: { venueId: string }[]; acts: { actId: string }[] };
export type ContactRow = Scalars<Models.Contact> & Assignments;
type ContactSummaryRow = Pick<ContactRow, "id" | "name" | "phone" | "email" | "roles"> &
  Assignments;
type GigContactRow = Scalars<Models.GigContact> & { contact: ContactRow };

function toOwners({ venues, acts }: Assignments): ContactOwner[] {
  return [
    ...venues.map(({ venueId }) => ({ kind: "venue" as const, id: venueId })),
    ...acts.map(({ actId }) => ({ kind: "act" as const, id: actId })),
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
