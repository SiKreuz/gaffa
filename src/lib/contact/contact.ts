import { getIntlayer } from "intlayer";

import { contactRoles } from "#lib/enums.js";
import type { ContactRole } from "#lib/enums.js";
import { locales } from "#lib/i18n/locale.js";
import type { Locale } from "#lib/i18n/locale.js";

import { rolesSchema } from "./contact.types";
import type { ContactSummary } from "./contact.types";

export type ContactOwner = { kind: "venue" | "act"; id: string };

export const contactRoutes = {
  venue: "/venues/[id]/contacts/[contactId]",
  act: "/acts/[id]/contacts/[contactId]",
} as const;

type Owned = Pick<ContactSummary, "venueId" | "actId">;

export function belongsTo(contact: Owned, owner: ContactOwner): boolean {
  return (owner.kind === "act" ? contact.actId : contact.venueId) === owner.id;
}

export function ownerOf({ venueId, actId }: Owned): ContactOwner {
  if (actId !== null) {
    return { kind: "act", id: actId };
  }
  if (venueId !== null) {
    return { kind: "venue", id: venueId };
  }
  throw new Error("A contact belongs to a venue or an act");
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
