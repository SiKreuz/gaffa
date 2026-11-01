import { rolesSchema } from "./contact.types";

export function addRole(roles: string[], draft: string): string[] {
  const role = draft.trim();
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
