import { describe, expect, test } from "vitest";

import { can, isPublicPath, requiredAction } from "./permissions";

describe("isPublicPath", () => {
  test.for([
    ["/login", true],
    ["/auth/callback", true],
    ["/healthz", true],
    ["/locale", true],
    ["/favicon.svg", true],
    ["/apple-touch-icon.png", true],
    ["/calendar/abc.ics", true],
    ["/calendar", false],
    ["/calendar/", false],
    ["/", false],
    ["/gigs/123", false],
  ] as const)("%s is public: %s", ([path, expected]) => {
    expect(isPublicPath(path)).toBe(expected);
  });
});

describe("can", () => {
  test.for([
    ["admin", "edit", true],
    ["admin", "manageUsers", true],
    ["admin", "answerForOthers", true],
    ["editor", "answerForOthers", false],
    ["viewer", "answerForOthers", false],
    ["editor", "edit", true],
    ["editor", "manageUsers", false],
    ["viewer", "edit", false],
    ["viewer", "manageUsers", false],
    ["crew", "edit", false],
    ["crew", "manageUsers", false],
    ["crew", "answerForOthers", false],
    [undefined, "edit", false],
  ] as const)("%s may %s: %s", ([role, action, expected]) => {
    expect(can(role, action)).toBe(expected);
  });
});

describe("requiredAction", () => {
  test.for([
    ["GET", "/", null],
    ["GET", "/gigs/123", null],
    ["POST", "/gigs/123", "edit"],
    ["POST", "/settings", "edit"],
    ["POST", "/login", null],
    ["GET", "/users", "manageUsers"],
    ["POST", "/users", "manageUsers"],
    ["GET", "/usersdefiniert", null],
    ["GET", "/gigs/new", "edit"],
    ["POST", "/calendar", null],
    ["POST", "/calendar/other", "edit"],
    ["GET", "/settings/checklist", "edit"],
    ["GET", "/tasks", "edit"],
    ["POST", "/locale", null],
  ] as const)("%s %s needs %s", ([method, path, expected]) => {
    expect(requiredAction(method, path, "")).toBe(expected);
  });

  test.for([
    ["/gigs/123", "?/rsvp", null],
    ["/gigs/123", "?/accommodation", null],
    ["/gigs/123", "?x=1&/accommodation", null],
    ["/gigs/123/setlist", "?/accommodation", "edit"],
    ["/gigs/new", "?/accommodation", "edit"],
    ["/gigs/123", "?/sleepHere", null],
    ["/gigs/123", "?/leaveLodging", null],
    ["/gigs/123", "?/placeGuest", "edit"],
    ["/rehearsals", "?/rsvp", null],
    ["/rehearsals", "?/rsvpAll", null],
    ["/rehearsals", "?/autoYes", null],
    ["/rehearsals", "?/create", "edit"],
    ["/rehearsals/x", "?/rsvp", "edit"],
    ["/gigs/123", "?/deal", "edit"],
    ["/gigs/123", "?/memberRsvp", "answerForOthers"],
    ["/gigs/123", "?x=1&/memberRsvp", "answerForOthers"],
    ["/gigs/123", "?/memberRsvp=", "answerForOthers"],
    ["/gigs/new", "?/memberRsvp", "edit"],
    ["/settings", "?/memberRsvp", "edit"],
    ["/gigs/123/setlist", "?/rsvp", "edit"],
    ["/settings", "?/rsvp", "edit"],
    ["/settings", "?/discord", "edit"],
    ["/settings", "?/discordTest", "edit"],
    ["/settings", "?/discordWebhook", "manageUsers"],
    ["/settings", "?x=1&/discordWebhook", "manageUsers"],
    ["/settings", "?/discordWebhook=", "manageUsers"],
    ["/settings", "?/discordWebhook&/discord", "manageUsers"],
    ["/gigs/123", "?/discordWebhook", "edit"],
    ["/settings", "?/requests", "edit"],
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
