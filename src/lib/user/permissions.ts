import type { Role } from "#lib/labels.js";

export type Action = "edit" | "manageUsers";

const allowed: Record<Role, Action[]> = {
  admin: ["edit", "manageUsers"],
  editor: ["edit"],
  viewer: [],
};

export function can(role: Role | undefined, action: Action): boolean {
  return role !== undefined && allowed[role].includes(action);
}

const publicPaths = new Set(["/login", "/auth/callback", "/healthz", "/locale"]);

export function isPublicPath(path: string): boolean {
  return publicPaths.has(path) || /^\/calendar\/[^/]+$/u.test(path);
}

const isRsvp = (path: string, search: string) =>
  /^\/gigs\/[^/]+$/u.test(path) && path !== "/gigs/new" && search === "?/rsvp";

export function requiredAction(method: string, path: string, search: string): Action | null {
  if (path === "/users" || path.startsWith("/users/")) return "manageUsers";
  if (path === "/gigs/new" || path === "/settings/checklist") return "edit";
  if (
    method === "GET" ||
    method === "HEAD" ||
    path === "/login" ||
    path === "/calendar" ||
    path === "/locale"
  ) {
    return null;
  }
  return isRsvp(path, search) ? null : "edit";
}
