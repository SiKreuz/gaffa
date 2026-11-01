import type { Models, Scalars } from "#lib/server/db.js";

import type { ContactInput } from "../contact.schema";
import {
  contactSchema,
  contactSummarySchema,
  gigContactSchema,
  rolesSchema,
} from "../contact.types";
import type { Contact, ContactSummary, GigContact } from "../contact.types";

type ContactRow = Scalars<Models.Contact>;
type ContactSummaryRow = Pick<ContactRow, "id" | "venueId" | "name" | "phone" | "email" | "roles">;
type GigContactRow = Scalars<Models.GigContact> & { contact: ContactRow };

export function toContactSummary(row: ContactSummaryRow): ContactSummary {
  return contactSummarySchema.parse({
    id: row.id,
    venueId: row.venueId,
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

function toRoles(column: string): string[] {
  return rolesSchema.parse(JSON.parse(column));
}

export function toRolesColumn(roles: string[]): string {
  return JSON.stringify(roles);
}

export function toContactRow(input: ContactInput) {
  return { ...input, roles: toRolesColumn(input.roles) };
}
