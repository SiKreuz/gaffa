import { page } from "$app/state";

import { can, requiredAction } from "./permissions";
import type { Action } from "./permissions";

export const currentRoles = () => page.data.user?.roles;

export const allowed = (action: Action) => can(currentRoles(), action);

export function mayPost(action: string): boolean {
  const needed = requiredAction("POST", page.url.pathname, action);
  return needed === null || allowed(needed);
}
