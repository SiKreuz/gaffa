import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import type { Action } from "./permissions";
import { isPublicPath, requiredAction } from "./permissions";

type Access = Action | "anyone" | "signedIn";

const pageServers = import.meta.glob<{ actions?: Record<string, unknown> }>(
  "/src/routes/**/+page.server.ts",
);
const endpoints = import.meta.glob<Record<string, unknown>>([
  "/src/routes/**/+server.ts",
  "/src/routes/.well-known/**/+server.ts",
]);
const routeFiles = import.meta.glob([
  "/src/routes/**/+{page.svelte,page.server.ts,server.ts}",
  "/src/routes/.well-known/**/+server.ts",
]);

function routeOf(file: string): string {
  return file.slice("/src/routes".length).replace(/\/\+[^/]+$/u, "") || "/";
}

function accessOf(method: string, route: string, search = ""): Access {
  const path = route.replaceAll(/\[\w+\]/gu, () => faker.string.uuid());
  return requiredAction(method, path, search) ?? (isPublicPath(path) ? "anyone" : "signedIn");
}

async function formActionAccess(): Promise<Record<string, Access>> {
  const perRoute = await Promise.all(
    Object.entries(pageServers).map(async ([file, load]) => {
      const route = routeOf(file);
      const { actions = {} } = await load();
      return Object.keys(actions).map((name) => {
        const search = name === "default" ? "" : `?/${name}`;
        return [`${route}${search}`, accessOf("POST", route, search)] as const;
      });
    }),
  );
  return Object.fromEntries(perRoute.flat());
}

const newActionHelp =
  "A form action was added, renamed or changed its access. Decide who may call it. If requiredAction() or isPublicPath() in permissions.ts gives the wrong access, fix it there with a case in permissions.test.ts. Then list the action in this table.";
const newRouteHelp =
  "A route was added, renamed or changed its access. Decide who may open it. Every path under /calendar/ is public by pattern, so keep non-feed pages elsewhere. If requiredAction() or isPublicPath() in permissions.ts gives the wrong access, fix it there with a case in permissions.test.ts. Then list the route in this table.";
const endpointHelp =
  "Mutations are form actions, which get the origin check in hooks.server.ts. Only add a +server.ts endpoint when a form action can't work (feeds, health checks, the OIDC callback, file downloads), make it GET-only, and list it here. The OAuth and MCP endpoints take POST, the MCP upload links PUT, by design (ADR-0035).";

// Importing every route module cold takes seconds on a busy machine.
describe("route permissions", { timeout: 30_000 }, () => {
  test("gives every form action the expected access", async () => {
    const access = await formActionAccess();

    expect(access, newActionHelp).toStrictEqual({
      "/booking?/create": "edit",
      "/booking?/followedUp": "edit",
      "/booking?/closeRequest": "edit",
      "/booking?/venueTold": "edit",
      "/booking?/venueYes": "edit",
      "/calendar?/token": "signedIn",
      "/connections?/disconnect": "band",
      "/oauth/authorize?/allow": "band",
      "/oauth/authorize?/deny": "band",
      "/gigs/[id]?/basics": "edit",
      "/gigs/[id]?/answerBy": "edit",
      "/gigs/[id]?/timetable": "edit",
      "/gigs/[id]?/setlist": "edit",
      "/gigs/[id]?/lineup": "edit",
      "/gigs/[id]?/tech": "edit",
      "/gigs/[id]?/createEngineer": "edit",
      "/gigs/[id]?/deal": "edit",
      "/gigs/[id]?/travel": "logistics",
      "/gigs/[id]?/hospitality": "edit",
      "/gigs/[id]?/addEntry": "signedIn",
      "/gigs/[id]?/updateEntry": "signedIn",
      "/gigs/[id]?/deleteEntry": "signedIn",
      "/finances?/addEntry": "signedIn",
      "/finances?/updateEntry": "signedIn",
      "/finances?/deleteEntry": "signedIn",
      "/finances?/setCheck": "finance",
      "/finances/payouts?/markPaid": "finance",
      "/finances/payouts?/markUnpaid": "finance",
      "/gigs/[id]?/refreshEstimate": "finance",
      "/gigs/[id]?/engineerShare": "finance",
      "/gigs/[id]?/settle": "finance",
      "/gigs/[id]?/reopenSettlement": "finance",
      "/gigs/[id]?/accommodation": "band",
      "/gigs/[id]?/sleepHere": "signedIn",
      "/gigs/[id]?/leaveLodging": "signedIn",
      "/gigs/[id]?/takeSeat": "signedIn",
      "/gigs/[id]?/leaveCar": "signedIn",
      "/gigs/[id]?/placePassenger": "logistics",
      "/gigs/[id]?/placeGuest": "logistics",
      "/gigs/[id]?/checklist": "edit",
      "/gigs/[id]?/addChecklistItem": "edit",
      "/gigs/[id]?/rsvp": "band",
      "/gigs/[id]?/memberRsvp": "answerForOthers",
      "/gigs/[id]?/toggleChecklistItem": "edit",
      "/gigs/[id]?/applyChecklistTemplate": "edit",
      "/gigs/[id]?/linkContact": "edit",
      "/gigs/[id]?/unlinkContact": "edit",
      "/gigs/[id]?/announce": "edit",
      "/gigs/[id]?/announceRequest": "edit",
      "/gigs/[id]?/confirm": "edit",
      "/gigs/[id]?/decline": "edit",
      "/gigs/[id]?/cancel": "edit",
      "/gigs/[id]?/reopen": "edit",
      "/gigs/[id]?/followedUp": "edit",
      "/gigs/[id]?/followUpOn": "edit",
      "/gigs/[id]?/closeRequest": "edit",
      "/gigs/[id]?/venueTold": "edit",
      "/gigs/[id]?/venueYes": "edit",
      "/gigs/[id]?/delete": "edit",
      "/gigs/[id]?/uploadFiles": "edit",
      "/gigs/[id]?/deleteFile": "edit",
      "/gigs/new": "edit",
      "/locale": "anyone",
      "/login?/login": "anyone",
      "/login?/logout": "anyone",
      "/rehearsals?/create": "edit",
      "/rehearsals?/createSeries": "edit",
      "/rehearsals?/update": "edit",
      "/rehearsals?/updateSeries": "edit",
      "/rehearsals?/cancel": "edit",
      "/rehearsals?/reinstate": "edit",
      "/rehearsals?/delete": "edit",
      "/rehearsals?/endSeries": "edit",
      "/rehearsals?/rsvp": "band",
      "/rehearsals?/rsvpAll": "band",
      "/rehearsals?/autoYes": "band",
      "/tasks?/toggleChecklistItem": "edit",
      "/tasks?/followedUp": "edit",
      "/tasks?/venueTold": "edit",
      "/settings?/home": "manageUsers",
      "/settings?/fuel": "logistics",
      "/settings?/discordWebhook": "manageUsers",
      "/settings?/discordTest": "manageUsers",
      "/settings?/requests": "manageUsers",
      "/settings?/finance": "manageUsers",
      "/settings?/requestsDiscord": "manageUsers",
      "/settings?/branding": "manageUsers",
      "/settings?/logo": "manageUsers",
      "/settings?/removeLogo": "manageUsers",
      "/settings?/icon": "manageUsers",
      "/settings?/removeIcon": "manageUsers",
      "/settings?/addBandDocument": "edit",
      "/settings?/replaceBandDocument": "edit",
      "/settings?/toggleBandDocument": "edit",
      "/settings?/deleteBandDocument": "edit",
      "/settings/checklist?/checklist": "edit",
      "/songs?/create": "edit",
      "/songs?/update": "edit",
      "/songs?/delete": "edit",
      "/tours?/create": "edit",
      "/tours?/quickCreate": "edit",
      "/tours/[id]?/update": "edit",
      "/tours/[id]?/travel": "logistics",
      "/tours/[id]?/delete": "edit",
      "/tours/[id]?/addEntry": "band",
      "/tours/[id]?/updateEntry": "band",
      "/tours/[id]?/deleteEntry": "band",
      "/tours/[id]?/settle": "finance",
      "/tours/[id]?/reopenSettlement": "finance",
      "/cars?/create": "logistics",
      "/cars/[id]?/update": "logistics",
      "/cars/[id]?/delete": "logistics",
      "/users?/change": "manageUsers",
      "/users?/delete": "manageUsers",
      "/users?/restore": "manageUsers",
      "/users?/merge": "manageUsers",
      "/users?/removeWithoutAccount": "manageUsers",
      "/acts?/create": "edit",
      "/acts?/quickCreate": "edit",
      "/acts/[id]?/update": "edit",
      "/acts/[id]?/assignContact": "edit",
      "/acts/[id]?/unassignContact": "edit",
      "/acts/[id]?/delete": "edit",
      "/festivals?/create": "edit",
      "/festivals?/quickCreate": "edit",
      "/festivals/[id]?/update": "edit",
      "/festivals/[id]?/assignContact": "edit",
      "/festivals/[id]?/unassignContact": "edit",
      "/festivals/[id]?/delete": "edit",
      "/contacts?/create": "edit",
      "/contacts?/quickCreate": "edit",
      "/contacts/[id]?/update": "edit",
      "/contacts/[id]?/assign": "edit",
      "/contacts/[id]?/unassign": "edit",
      "/contacts/[id]?/delete": "edit",
      "/venues?/create": "edit",
      "/venues?/quickCreate": "edit",
      "/venues/[id]?/update": "edit",
      "/venues/[id]?/assignContact": "edit",
      "/venues/[id]?/unassignContact": "edit",
      "/venues/[id]?/delete": "edit",
      "/venues/[id]?/uploadFiles": "edit",
      "/venues/[id]?/deleteFile": "edit",
    });
  });

  test("gives every route the expected access on GET", () => {
    const routes = new Set(Object.keys(routeFiles).map((file) => routeOf(file)));

    const access = Object.fromEntries([...routes].map((route) => [route, accessOf("GET", route)]));

    expect(access, newRouteHelp).toStrictEqual({
      "/": "signedIn",
      "/addresses": "band",
      "/auth/callback": "anyone",
      "/booking": "band",
      "/branding/logo": "signedIn",
      "/calendar": "signedIn",
      "/calendar/[token].ics": "anyone",
      "/connections": "band",
      "/mcp": "band",
      "/mcp/uploads/[token]": "anyone",
      "/oauth/authorize": "band",
      "/oauth/register": "anyone",
      "/oauth/revoke": "anyone",
      "/oauth/token": "anyone",
      "/.well-known/oauth-authorization-server": "anyone",
      "/.well-known/oauth-protected-resource": "anyone",
      "/.well-known/oauth-protected-resource/mcp": "anyone",
      "/contacts": "band",
      "/contacts/[id]": "band",
      "/festivals": "band",
      "/festivals/[id]": "band",
      "/finances": "signedIn",
      "/finances/payouts": "band",
      "/finances/receipts/[id]": "signedIn",
      "/finances/[year].csv": "band",
      "/finances/receipts.zip": "finance",
      "/favicon.svg": "anyone",
      "/apple-touch-icon.png": "anyone",
      "/gigs/[id]": "signedIn",
      "/gigs/[id]/daysheet": "signedIn",
      "/gigs/[id]/files/[fileId]": "signedIn",
      "/gigs/[id]/setlist": "signedIn",
      "/gigs/new": "edit",
      "/healthz": "anyone",
      "/locale": "anyone",
      "/login": "anyone",
      "/more": "signedIn",
      "/rehearsals": "band",
      "/settings": "band",
      "/settings/band-documents/[id]": "band",
      "/avatars/[id]": "signedIn",
      "/settings/checklist": "edit",
      "/songs": "band",
      "/tasks": "band",
      "/tours": "band",
      "/tours/[id]": "band",
      "/cars": "band",
      "/cars/[id]": "band",
      "/users": "manageUsers",
      "/acts": "band",
      "/acts/[id]": "band",
      "/venues": "band",
      "/venues/[id]": "band",
      "/venues/[id]/files/[fileId]": "band",
    });
  });

  test("serves only GET from endpoints", async () => {
    const methods = Object.fromEntries(
      await Promise.all(
        Object.entries(endpoints).map(
          async ([file, load]) => [routeOf(file), Object.keys(await load())] as const,
        ),
      ),
    );

    expect(methods, endpointHelp).toStrictEqual({
      "/addresses": ["GET"],
      "/auth/callback": ["GET"],
      "/branding/logo": ["GET"],
      "/calendar/[token].ics": ["GET"],
      "/favicon.svg": ["GET"],
      "/apple-touch-icon.png": ["GET"],
      "/healthz": ["GET"],
      "/gigs/[id]/files/[fileId]": ["GET"],
      "/venues/[id]/files/[fileId]": ["GET"],
      "/settings/band-documents/[id]": ["GET"],
      "/avatars/[id]": ["GET"],
      "/finances/receipts/[id]": ["GET"],
      "/finances/[year].csv": ["GET"],
      "/finances/receipts.zip": ["GET"],
      "/.well-known/oauth-authorization-server": ["GET"],
      "/.well-known/oauth-protected-resource": ["GET"],
      "/.well-known/oauth-protected-resource/mcp": ["GET"],
      "/mcp": ["POST"],
      "/mcp/uploads/[token]": ["PUT"],
      "/oauth/register": ["POST"],
      "/oauth/token": ["POST"],
      "/oauth/revoke": ["POST"],
    });
  });
});
