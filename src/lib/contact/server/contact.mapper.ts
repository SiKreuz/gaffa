import type { Models, Scalars } from "#lib/server/db.js";

import {
  contactSchema,
  contactSummarySchema,
  gigContactSchema,
  rolesSchema,
} from "../contact.types";
import type { Contact, ContactSummary, GigContact } from "../contact.types";

type ContactRow = Scalars<Models.Contact>;
type ContactSummaryRow = Pick<ContactRow, "id" | "name" | "company" | "phone" | "email">;
type GigContactRow = Scalars<Models.GigContact> & { contact: ContactRow };

export function toContactSummary(row: ContactSummaryRow): ContactSummary {
  return contactSummarySchema.parse({
    id: row.id,
    name: row.name,
    company: row.company,
    phone: row.phone,
    email: row.email,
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
