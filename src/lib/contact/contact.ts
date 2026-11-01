export function addRole(roles: string[], draft: string): string[] {
  const role = draft.trim();
  return role === "" || roles.includes(role) ? roles : [...roles, role];
}
