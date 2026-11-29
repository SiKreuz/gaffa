import { page } from "$app/state";

import { can, requiredAction } from "./permissions";
import type { Action } from "./permissions";

export const currentRole = () => page.data.user?.role;

export const allowed = (action: Action) => can(currentRole(), action);

export function mayPost(action: string): boolean {
  const needed = requiredAction("POST", page.url.pathname, action);
  return needed === null || allowed(needed);
}
