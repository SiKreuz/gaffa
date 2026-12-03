import { assert, describe, expect, test } from "vitest";

import { can, gigIdOf, isGigPath, isPublicPath, requiredAction, routedPath } from "./permissions";

describe("routedPath", () => {
  test.for([
    ["/users", "/users"],
    ["/%75sers", "/users"],
    ["/%55sers", "/Users"],
    ["/finances/%70ayouts", "/finances/payouts"],
    ["/%67igs/%34%61", "/gigs/4a"],
    ["/%67IGS", "/gIGS"],
    ["/gigs/%2e%2E", "/gigs/.."],
    ["/users%2Fx", "/users%2Fx"],
    ["/users%2fx", "/users%2fx"],
    ["/%2575sers", "/%2575sers"],
    ["/%25%75sers", "/%25users"],
    ["/users;x", "/users;x"],
    ["//users", "//users"],
    ["/%C3%BC", "/ü"],
    ["/", "/"],
    ["//", "//"],
    ["/gigs/new/", "/gigs/new"],
    ["/%67igs/new/", "/gigs/new"],
    ["/finances/", "/finances"],
    ["/gigs//", "/gigs//"],
    ["/users%2F", "/users%2F"],
  ] as const)("decodes %s to %s", ([pathname, expected]) => {
    const path = routedPath(pathname);

    expect(path).toBe(expected);
  });

  test.for(["/%E0%A4%A", "/%C3", "/%ZZ"])("refuses the malformed %s", (pathname) => {
    const path = routedPath(pathname);

    expect(path).toBeUndefined();
  });

  test.for([
    ["GET", "/%75sers", "", "manageUsers"],
    ["POST", "/%75sers", "?/change", "manageUsers"],
    ["POST", "/%73ettings", "?/finance", "manageUsers"],
    ["POST", "/finances/%70ayouts", "?/markPaid", "finance"],
    ["POST", "/%67igs/123", "?/settle", "finance"],
    ["GET", "/gigs/new/", "", "edit"],
    ["GET", "/settings/checklist/", "", "edit"],
    ["GET", "/users/", "", "manageUsers"],
    ["GET", "/finances/", "", null],
    ["GET", "/", "", null],
    ["GET", "//", "", "band"],
  ] as const)("lets %s %s%s need %s", ([method, pathname, search, expected]) => {
    const path = routedPath(pathname);
    assert(path !== undefined);

    const action = requiredAction(method, path, search);

    expect(action).toBe(expected);
  });

  test.for([
    ["/login/", true],
    ["/calendar/abc.ics/", true],
    ["/calendar/", false],
    ["//", false],
  ] as const)("treats %s as public: %s", ([pathname, expected]) => {
    const path = routedPath(pathname);
    assert(path !== undefined);

    expect(isPublicPath(path)).toBe(expected);
  });
});

describe("isPublicPath", () => {
  test.for([
    ["/login", true],
    ["/auth/callback", true],
    ["/healthz", true],
    ["/locale", true],
    ["/favicon.svg", true],
    ["/apple-touch-icon.png", true],
    ["/calendar/abc.ics", true],
    ["/.well-known/oauth-protected-resource", true],
    ["/.well-known/oauth-protected-resource/mcp", true],
    ["/.well-known/oauth-authorization-server", true],
    ["/oauth/register", true],
    ["/oauth/token", true],
    ["/oauth/revoke", true],
    ["/mcp/uploads/abc", true],
    ["/mcp/uploads", false],
    ["/mcp", false],
    ["/oauth/authorize", false],
    ["/connections", false],
    ["/calendar", false],
    ["/calendar/", false],
    ["/", false],
    ["/gigs/123", false],
  ] as const)("%s is public: %s", ([path, expected]) => {
    expect(isPublicPath(path)).toBe(expected);
  });
});

describe("isGigPath", () => {
  test.for([
    ["/gigs/123", true],
    ["/gigs/123/daysheet", true],
    ["/gigs/new", false],
    ["/gigs", false],
    ["/venues/123", false],
  ] as const)("%s is under one gig: %s", ([path, expected]) => {
    expect(isGigPath(path)).toBe(expected);
  });
});

describe("gigIdOf", () => {
  const id = "019a3f00-0000-7000-8000-000000000000";

  test.for([
    [`/gigs/${id}`, id],
    [`/gigs/${id}/daysheet`, id],
    [`/gigs/${id}/files/019a3f00-0000-7000-8000-000000000001`, id],
    ["/gigs/123", undefined],
    ["/gigs/new", undefined],
    ["/gigs", undefined],
    [`/venues/${id}`, undefined],
  ] as const)("%s belongs to gig %s", ([path, expected]) => {
    expect(gigIdOf(path)).toBe(expected);
  });
});

describe("can", () => {
  test.for([
    [["viewer", "admin"], "edit", true],
    [["viewer", "admin"], "manageUsers", true],
    [["viewer", "admin"], "answerForOthers", true],
    [["viewer", "admin"], "band", true],
    [["viewer", "booking"], "edit", true],
    [["viewer", "booking"], "manageUsers", false],
    [["viewer", "booking"], "answerForOthers", true],
    [["viewer", "logistics"], "edit", false],
    [["viewer", "finance"], "edit", false],
    [["viewer", "logistics", "booking"], "edit", true],
    [["viewer"], "edit", false],
    [["viewer"], "logistics", false],
    [["viewer"], "finance", false],
    [["viewer", "finance"], "finance", true],
    [["viewer", "booking"], "finance", false],
    [["viewer", "admin"], "finance", true],
    [["crew"], "finance", false],
    [["viewer", "logistics"], "logistics", true],
    [["viewer", "booking"], "logistics", true],
    [["viewer", "finance"], "logistics", false],
    [["viewer", "admin"], "logistics", true],
    [["crew"], "logistics", false],
    [["viewer"], "manageUsers", false],
    [["viewer"], "answerForOthers", false],
    [["viewer", "logistics"], "answerForOthers", false],
    [["viewer", "finance"], "answerForOthers", false],
    [["viewer"], "band", true],
    [["crew"], "edit", false],
    [["crew"], "manageUsers", false],
    [["crew"], "answerForOthers", false],
    [["crew"], "band", false],
    [[], "band", false],
    [undefined, "edit", false],
  ] as const)("%o may %s: %s", ([roles, action, expected]) => {
    expect(can(roles, action)).toBe(expected);
  });
});

describe("requiredAction", () => {
  test.for([
    ["GET", "/", null],
    ["GET", "/gigs/123", null],
    ["POST", "/gigs/123", "edit"],
    ["POST", "/settings", "manageUsers"],
    ["POST", "/login", null],
    ["GET", "/users", "manageUsers"],
    ["POST", "/users", "manageUsers"],
    ["GET", "/usersdefiniert", "band"],
    ["GET", "/gigs/new", "edit"],
    ["POST", "/calendar", null],
    ["POST", "/calendar/other", "edit"],
    ["GET", "/settings/checklist", "edit"],
    ["GET", "/tasks", "band"],
    ["POST", "/tasks", "edit"],
    ["POST", "/locale", null],
    ["GET", "/login", null],
    ["GET", "/healthz", null],
    ["GET", "/calendar", null],
    ["GET", "/more", null],
    ["GET", "/gigs/123/daysheet", null],
    ["GET", "/gigs/123/files/456", null],
    ["GET", "/avatars/123", null],
    ["GET", "/branding/logo", null],
    ["GET", "/finances", null],
    ["GET", "/finances/receipts/123", null],
    ["GET", "/finances/receipts/123/x", "band"],
    ["GET", "/finances/other", "band"],
    ["GET", "/finances/2026.csv", "band"],
    ["GET", "/rehearsals", "band"],
    ["GET", "/songs", "band"],
    ["GET", "/tours/123", "band"],
    ["GET", "/venues", "band"],
    ["GET", "/settings", "band"],
    ["HEAD", "/venues", "band"],
    ["POST", "/oauth/register", null],
    ["POST", "/oauth/token", null],
    ["POST", "/oauth/revoke", null],
    ["PUT", "/mcp/uploads/abc", null],
    ["PUT", "/mcp/uploads/abc/x", "edit"],
    ["GET", "/oauth/authorize", "band"],
    ["POST", "/oauth/authorize", "band"],
    ["GET", "/connections", "band"],
    ["POST", "/connections", "band"],
    ["POST", "/mcp", "band"],
    ["GET", "/mcp", "band"],
  ] as const)("%s %s needs %s", ([method, path, expected]) => {
    expect(requiredAction(method, path, "")).toBe(expected);
  });

  test.for([
    ["/gigs/123", "?/rsvp", "band"],
    ["/gigs/123", "?/accommodation", "band"],
    ["/gigs/123", "?x=1&/accommodation", "band"],
    ["/gigs/123/setlist", "?/accommodation", "edit"],
    ["/gigs/new", "?/accommodation", "edit"],
    ["/gigs/123", "?/sleepHere", null],
    ["/gigs/123", "?/leaveLodging", null],
    ["/gigs/123", "?/placeGuest", "logistics"],
    ["/gigs/123", "?/takeSeat", null],
    ["/gigs/123", "?/leaveCar", null],
    ["/gigs/123", "?/placePassenger", "logistics"],
    ["/gigs/123", "?/travel", "logistics"],
    ["/gigs/123/setlist", "?/travel", "edit"],
    ["/tours/123", "?/travel", "logistics"],
    ["/cars", "?/create", "logistics"],
    ["/cars/123", "?/update", "logistics"],
    ["/cars/123", "?/delete", "logistics"],
    ["/settings", "?/fuel", "logistics"],
    ["/gigs/123", "?/fuel", "edit"],
    ["/gigs/123", "?/addEntry", null],
    ["/gigs/123", "?/updateEntry", null],
    ["/gigs/123", "?/deleteEntry", null],
    ["/gigs/123", "?/refreshEstimate", "finance"],
    ["/gigs/123", "?/settle", "finance"],
    ["/gigs/123", "?/reopenSettlement", "finance"],
    ["/tours/123", "?/settle", "finance"],
    ["/tours/123", "?/reopenSettlement", "finance"],
    ["/finances/payouts", "?/markPaid", "finance"],
    ["/finances/payouts", "?/markUnpaid", "finance"],
    ["/gigs/123/setlist", "?/settle", "edit"],
    ["/gigs/123/setlist", "?/addEntry", "edit"],
    ["/finances", "?/addEntry", null],
    ["/finances", "?/updateEntry", null],
    ["/finances", "?/deleteEntry", null],
    ["/finances", "?/submit", "edit"],
    ["/tours/123", "?/addEntry", "band"],
    ["/tours/123", "?/updateEntry", "band"],
    ["/tours/123", "?/deleteEntry", "band"],
    ["/tours/123", "?/update", "edit"],
    ["/tours/123/x", "?/addEntry", "edit"],
    ["/rehearsals", "?/rsvp", "band"],
    ["/rehearsals", "?/rsvpAll", "band"],
    ["/rehearsals", "?/autoYes", "band"],
    ["/rehearsals", "?/create", "edit"],
    ["/rehearsals/x", "?/rsvp", "edit"],
    ["/gigs/123", "?/deal", "edit"],
    ["/gigs/123", "?/memberRsvp", "answerForOthers"],
    ["/gigs/123", "?x=1&/memberRsvp", "answerForOthers"],
    ["/gigs/123", "?/memberRsvp=", "answerForOthers"],
    ["/gigs/new", "?/memberRsvp", "edit"],
    ["/settings", "?/memberRsvp", "manageUsers"],
    ["/gigs/123/setlist", "?/rsvp", "edit"],
    ["/settings", "?/rsvp", "manageUsers"],
    ["/settings", "?/discord", "manageUsers"],
    ["/settings", "?/discordTest", "manageUsers"],
    ["/settings", "?/discordWebhook", "manageUsers"],
    ["/settings", "?x=1&/discordWebhook", "manageUsers"],
    ["/settings", "?/discordWebhook=", "manageUsers"],
    ["/settings", "?/discordWebhook&/discord", "manageUsers"],
    ["/gigs/123", "?/discordWebhook", "edit"],
    ["/settings", "?/requests", "manageUsers"],
    ["/settings", "?/home", "manageUsers"],
    ["/settings", "?/finance", "manageUsers"],
    ["/settings", "?/addBandDocument", "edit"],
    ["/settings", "?/deleteBandDocument", "edit"],
    ["/settings/checklist", "?/checklist", "edit"],
    ["/settings", "?/requestsDiscord", "manageUsers"],
    ["/settings", "?/branding", "manageUsers"],
    ["/settings", "?/logo", "manageUsers"],
    ["/settings", "?/removeLogo", "manageUsers"],
    ["/settings", "?/icon", "manageUsers"],
    ["/settings", "?/removeIcon", "manageUsers"],
  ] as const)("a post to %s%s needs %s", ([path, search, expected]) => {
    expect(requiredAction("POST", path, search)).toBe(expected);
  });
});
