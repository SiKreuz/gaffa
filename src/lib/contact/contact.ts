import { getIntlayer } from "intlayer";

import { locales } from "#lib/i18n/locale.js";
import type { Locale } from "#lib/i18n/locale.js";
import { contactRoles, keys } from "#lib/labels.js";

import { rolesSchema } from "./contact.types";

const knownRoles = keys(contactRoles);

const roleLabels = (locale: Locale) => getIntlayer("enums", locale).contactRole;

export function toRole(text: string): string {
  const role = text.trim();
  const typed = role.toLowerCase();
  const names = (key: (typeof knownRoles)[number]) => [
    key,
    ...locales.map((locale) => roleLabels(locale)[key]),
  ];
  const known = knownRoles.find((key) => names(key).some((name) => name.toLowerCase() === typed));
  return known ?? role;
}

export function roleLabel(role: string, locale: Locale): string {
  const known = knownRoles.find((key) => key === role);
  return known === undefined ? role : roleLabels(locale)[known];
}

export function addRole(roles: string[], draft: string): string[] {
  const role = toRole(draft);
  return role === "" || roles.includes(role) ? roles : [...roles, role];
}

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

export function postedRoles(value: string): string[] {
  const result = rolesSchema.safeParse(parseJson(value));
  return result.success ? result.data : [];
}
