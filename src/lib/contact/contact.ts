import { getIntlayer } from "intlayer";

import { contactRoles } from "#lib/enums.js";
import type { ContactRole } from "#lib/enums.js";
import { locales } from "#lib/i18n/locale.js";
import type { Locale } from "#lib/i18n/locale.js";

import { rolesSchema } from "./contact.types";
import type { ContactListItem, ContactOwner, ContactSummary } from "./contact.types";

export function belongsTo(contact: Pick<ContactSummary, "owners">, owner: ContactOwner): boolean {
  return contact.owners.some(({ kind, id }) => kind === owner.kind && id === owner.id);
}

const roleLabels = (locale: Locale) => getIntlayer("enums", locale).contactRole;

const legacyRoles = new Map<string, ContactRole>([
  ["organizer", "booker"],
  ["veranstalter", "booker"],
  ["promoter", "booker"],
]);

const names = (key: ContactRole) => [key, ...locales.map((locale) => roleLabels(locale)[key])];

export function toRole(text: string): ContactRole | undefined {
  const typed = text.trim().toLowerCase();
  const known = contactRoles.find((key) => names(key).some((name) => name.toLowerCase() === typed));
  return known ?? legacyRoles.get(typed);
}

export function roleLabel(role: ContactRole, locale: Locale): string {
  return roleLabels(locale)[role];
}

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

export function postedRoles(value: string): ContactRole[] {
  const result = rolesSchema.safeParse(parseJson(value));
  return result.success ? result.data : [];
}

export const contactFilters = ["all", "venue", "act", "festival", "none"] as const;

export type ContactFilter = (typeof contactFilters)[number];

function inFilter({ assignments }: ContactListItem, filter: ContactFilter): boolean {
  if (filter === "all") {
    return true;
  }
  if (filter === "none") {
    return assignments.length === 0;
  }
  return assignments.some((owner) => owner.kind === filter);
}

function matches({ name, email, phone, assignments }: ContactListItem, query: string): boolean {
  const words = [name, email, phone, ...assignments.map((owner) => owner.name)];
  return words.some((word) => word.toLowerCase().includes(query));
}

export function filterContacts(
  contacts: readonly ContactListItem[],
  { filter, query }: { filter: ContactFilter; query: string },
): ContactListItem[] {
  const typed = query.trim().toLowerCase();
  return contacts.filter((contact) => inFilter(contact, filter) && matches(contact, typed));
}
