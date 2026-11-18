import type { Role } from "#lib/enums.js";

export type Action = "edit" | "manageUsers" | "answerForOthers";

const allowed: Record<Role, Action[]> = {
  admin: ["edit", "manageUsers", "answerForOthers"],
  editor: ["edit"],
  viewer: [],
  crew: [],
};

export function can(role: Role | undefined, action: Action): boolean {
  return role !== undefined && allowed[role].includes(action);
}

const publicPaths = new Set([
  "/login",
  "/auth/callback",
  "/healthz",
  "/locale",
  "/favicon.svg",
  "/apple-touch-icon.png",
]);

export function isPublicPath(path: string): boolean {
  return publicPaths.has(path) || /^\/calendar\/[^/]+$/u.test(path);
}

function actionName(search: string): string | undefined {
  const key = [...new URLSearchParams(search).keys()].find((name) => name.startsWith("/"));
  return key?.slice(1);
}

const adminSettings = new Set([
  "discordWebhook",
  "requestsDiscord",
  "branding",
  "logo",
  "removeLogo",
  "icon",
  "removeIcon",
]);

const memberRehearsalActions = new Set(["?/rsvp", "?/rsvpAll", "?/autoYes"]);

const memberGigActions = new Set(["rsvp", "accommodation", "sleepHere", "leaveLodging"]);

const isGigPage = (path: string) => /^\/gigs\/[^/]+$/u.test(path) && path !== "/gigs/new";

export function requiredAction(method: string, path: string, search: string): Action | null {
  if (path === "/users" || path.startsWith("/users/")) {
    return "manageUsers";
  }
  if (path === "/settings" && adminSettings.has(actionName(search) ?? "")) {
    return "manageUsers";
  }
  if (path === "/gigs/new" || path === "/settings/checklist" || path === "/tasks") {
    return "edit";
  }
  if (
    method === "GET" ||
    method === "HEAD" ||
    path === "/login" ||
    path === "/calendar" ||
    path === "/locale"
  ) {
    return null;
  }
  if (isGigPage(path) && actionName(search) === "memberRsvp") {
    return "answerForOthers";
  }
  if (path === "/rehearsals" && memberRehearsalActions.has(search)) {
    return null;
  }
  return isGigPage(path) && memberGigActions.has(actionName(search) ?? "") ? null : "edit";
}
