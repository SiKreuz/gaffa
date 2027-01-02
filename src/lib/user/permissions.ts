import type { Role } from "#lib/enums.js";
import { gigIdSchema } from "#lib/ids.js";
import type { GigId } from "#lib/ids.js";

export type Action = "edit" | "logistics" | "finance" | "manageUsers" | "answerForOthers" | "band";

const allowed: Record<Role, Action[]> = {
  viewer: ["band"],
  logistics: ["logistics", "band"],
  booking: ["edit", "logistics", "answerForOthers", "band"],
  finance: ["finance", "band"],
  admin: ["edit", "logistics", "finance", "manageUsers", "answerForOthers", "band"],
  crew: [],
};

export function can(roles: readonly Role[] | undefined, action: Action): boolean {
  return roles?.some((role) => allowed[role].includes(action)) ?? false;
}

const oauthEndpoints = ["/oauth/register", "/oauth/token", "/oauth/revoke"];

const memberPosts = new Set(["/oauth/authorize", "/connections", "/mcp"]);

const openPosts = new Set(["/login", "/calendar", "/locale", ...oauthEndpoints]);

const publicPaths = new Set([
  "/login",
  "/auth/callback",
  "/healthz",
  "/locale",
  "/favicon.svg",
  "/apple-touch-icon.png",
  "/.well-known/oauth-protected-resource",
  "/.well-known/oauth-protected-resource/mcp",
  "/.well-known/oauth-authorization-server",
  ...oauthEndpoints,
]);

const trailingSlash = /(?<=[^/])\/$/u;

export function routedPath(pathname: string): string | undefined {
  try {
    // Matches decode_pathname() and the optional trailing slash of every route pattern but `/` in @sveltejs/kit, so access is decided on the path the router matches.
    return pathname
      .split("%25")
      .map((part) => decodeURI(part))
      .join("%25")
      .replace(trailingSlash, "");
  } catch {
    return undefined;
  }
}

export function isUploadPath(path: string): boolean {
  return /^\/mcp\/uploads\/[^/]+$/u.test(path);
}

export function isPublicPath(path: string): boolean {
  return publicPaths.has(path) || /^\/calendar\/[^/]+$/u.test(path) || isUploadPath(path);
}

function actionName(search: string): string | undefined {
  const key = [...new URLSearchParams(search).keys()].find((name) => name.startsWith("/"));
  return key?.slice(1);
}

const bandDocumentActions = new Set([
  "addBandDocument",
  "replaceBandDocument",
  "toggleBandDocument",
  "deleteBandDocument",
]);

function settingsAction(search: string): Action {
  const name = actionName(search) ?? "";
  if (name === "fuel") {
    return "logistics";
  }
  return bandDocumentActions.has(name) ? "edit" : "manageUsers";
}

const memberRehearsalActions = new Set(["?/rsvp", "?/rsvpAll", "?/autoYes"]);

const memberGigActions = new Set(["rsvp", "accommodation"]);

const entryActions = new Set(["addEntry", "updateEntry", "deleteEntry"]);

const invoiceActions = new Set(["uploadInvoice", "withdrawInvoice"]);

const everyoneGigActions = new Set([
  "sleepHere",
  "leaveLodging",
  "takeSeat",
  "leaveCar",
  "crewAnswer",
  ...entryActions,
]);

const logisticsGigActions = new Set(["placeGuest", "placePassenger", "travel"]);

const settlementActions = new Set(["settle", "reopenSettlement", "takeBackPayout"]);

function isFinanceAction(path: string, name: string): boolean {
  return (
    ((isGigPage(path) || isTourPage(path)) && settlementActions.has(name)) ||
    (isGigPage(path) && name === "engineerShare") ||
    (path === "/finances" && name === "setCheck")
  );
}

const isCarPath = (path: string) => path === "/cars" || /^\/cars\/[^/]+$/u.test(path);

const isGigPage = (path: string) => /^\/gigs\/[^/]+$/u.test(path) && path !== "/gigs/new";

const isTourPage = (path: string) => /^\/tours\/[^/]+$/u.test(path);

function gigSegment(path: string): string | undefined {
  const segment = /^\/gigs\/(?<id>[^/]+)(?:\/|$)/u.exec(path)?.groups?.id;
  return segment === "new" ? undefined : segment;
}

export function isGigPath(path: string): boolean {
  return gigSegment(path) !== undefined;
}

export function readsGigPage(method: string, path: string): boolean {
  return method === "GET" && isGigPage(path);
}

export function answersAsCrew(method: string, path: string, search: string): boolean {
  const actions = [...new URLSearchParams(search).keys()].filter((name) => name.startsWith("/"));
  return (
    method === "POST" && isGigPage(path) && actions.length === 1 && actions[0] === "/crewAnswer"
  );
}

export function gigIdOf(path: string): GigId | undefined {
  const parsed = gigIdSchema.safeParse(gigSegment(path));
  return parsed.success ? parsed.data : undefined;
}

const crewPages = new Set(["/", "/calendar", "/more", "/finances", "/branding/logo"]);

const crewFiles = /^\/(?:avatars|finances\/receipts|finances\/invoices)\/[^/]+$/u;

function crewMayRead(path: string): boolean {
  return crewPages.has(path) || isPublicPath(path) || isGigPath(path) || crewFiles.test(path);
}

function postAction(path: string, search: string): Action | null {
  const name = actionName(search) ?? "";
  if (isGigPage(path) && name === "memberRsvp") {
    return "answerForOthers";
  }
  if (
    (isGigPage(path) && logisticsGigActions.has(name)) ||
    (isTourPage(path) && name === "travel") ||
    isCarPath(path)
  ) {
    return "logistics";
  }
  if (isFinanceAction(path, name)) {
    return "finance";
  }
  if (path === "/finances" && (entryActions.has(name) || invoiceActions.has(name))) {
    return null;
  }
  if (isTourPage(path) && entryActions.has(name)) {
    return "band";
  }
  if (memberPosts.has(path)) {
    return "band";
  }
  if (path === "/rehearsals" && memberRehearsalActions.has(search)) {
    return "band";
  }
  if (isGigPage(path) && memberGigActions.has(name)) {
    return "band";
  }
  return isGigPage(path) && everyoneGigActions.has(name) ? null : "edit";
}

export function requiredAction(method: string, path: string, search: string): Action | null {
  if (path === "/users" || path.startsWith("/users/")) {
    return "manageUsers";
  }

  if (path === "/gigs/new" || path === "/settings/checklist") {
    return "edit";
  }
  if (path === "/finances/receipts.zip") {
    return "finance";
  }
  if (method === "GET" || method === "HEAD") {
    return crewMayRead(path) ? null : "band";
  }
  if (openPosts.has(path) || isUploadPath(path)) {
    return null;
  }
  if (path === "/settings") {
    return settingsAction(search);
  }
  return postAction(path, search);
}
