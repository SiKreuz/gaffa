import { contactRoles, keys } from "#lib/labels.js";

import { rolesSchema } from "./contact.types";

const knownRoles = keys(contactRoles);

export function toRole(text: string): string {
  const role = text.trim();
  const typed = role.toLowerCase();
  const known = knownRoles.find(
    (key) => key.toLowerCase() === typed || contactRoles[key].toLowerCase() === typed,
  );
  return known ?? role;
}

export function roleLabel(role: string): string {
  const known = knownRoles.find((key) => key === role);
  return known === undefined ? role : contactRoles[known];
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
