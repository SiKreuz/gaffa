import { describe, expect, test, vi } from "vitest";

import { fakeId } from "#lib/testing/ids.js";
import { buildAuthUser } from "#lib/testing/roles.js";

import { admission, entry } from "./gate";

const origin = "https://gaffa.test";

function facts(method: string, target: string, from = origin) {
  const url = new URL(target, origin);
  const request = new Request(url, {
    method,
    headers: { origin: from, "content-type": "application/x-www-form-urlencoded" },
  });
  return { request, url };
}

const mixesNothing = () => Promise.resolve(false);

describe("entry", () => {
  test.for(["/%E0%A4%A", "/%ZZ"])("answers the malformed %s with a bad request", (target) => {
    const verdict = entry(facts("GET", target));

    expect(verdict).toBe("badRequest");
  });

  test.for(["/oauth/token", "/oauth/%74oken", "/oauth/token/", "/mcp/uploads/%61bc"])(
    "lets a cross-site post to %s through",
    (target) => {
      const verdict = entry(facts("POST", target, "https://elsewhere.test"));

      expect(verdict).toBe("open");
    },
  );

  test("refuses a cross-site form post", () => {
    const verdict = entry(facts("POST", "/%67igs", "https://elsewhere.test"));

    expect(verdict).toBe("crossSite");
  });
});

describe("admission", () => {
  test.for([
    ["POST", "/%75sers?/roles", "booking"],
    ["POST", "/%75sers?/change", "booking"],
    ["GET", "/%75sers", "viewer"],
    ["GET", "/gigs/new/", "viewer"],
    ["GET", "/settings/checklist/", "viewer"],
    ["GET", "/%73ettings/checklist", "viewer"],
  ] as const)("refuses %s %s to a %s", async ([method, target, role]) => {
    const verdict = await admission(facts(method, target), buildAuthUser(role), mixesNothing);

    expect(verdict).toBe("forbidden");
  });

  test.for([
    ["GET", "/gigs/new", "booking"],
    ["GET", "/", "viewer"],
    ["GET", "/finances/", "crew"],
  ] as const)("lets %s %s through for a %s", async ([method, target, role]) => {
    const verdict = await admission(facts(method, target), buildAuthUser(role), mixesNothing);

    expect(verdict).toBe("pass");
  });

  test.for(["/login", "/%6cogin", "/login/"])("lets a stranger open %s", async (target) => {
    const verdict = await admission(facts("GET", target), undefined, mixesNothing);

    expect(verdict).toBe("pass");
  });

  test("sends a stranger to the login otherwise", async () => {
    const verdict = await admission(facts("GET", "/%67igs"), undefined, mixesNothing);

    expect(verdict).toBe("login");
  });

  test.for([
    ["/gigs/", ""],
    ["/%67igs/", ""],
    ["/%67igs/", "/"],
    ["/%67igs/", "/files"],
  ] as const)("hides a gig the crew user does not mix at %s<id>%s", async ([prefix, suffix]) => {
    const gigId = fakeId("gig");
    const crew = buildAuthUser("crew");
    const mixes = vi.fn<Parameters<typeof admission>[2]>(mixesNothing);

    const verdict = await admission(facts("GET", `${prefix}${gigId}${suffix}`), crew, mixes);

    expect(verdict).toBe("notFound");
    expect(mixes).toHaveBeenCalledWith(gigId, crew.id);
  });

  test.for([
    ["viewer", "/gigs/", ""],
    ["viewer", "/%67igs/", "/"],
    ["viewer", "/%67igs/", "/files"],
    ["booking", "/gigs/", ""],
    ["booking", "/%67igs/", "/"],
    ["booking", "/%67igs/", "/files"],
  ] as const)(
    "lets a %s open %s<id>%s without asking who mixes it",
    async ([role, prefix, suffix]) => {
      const mixes = vi.fn<Parameters<typeof admission>[2]>(mixesNothing);

      const verdict = await admission(
        facts("GET", `${prefix}${fakeId("gig")}${suffix}`),
        buildAuthUser(role),
        mixes,
      );

      expect(verdict).toBe("pass");
      expect(mixes).not.toHaveBeenCalled();
    },
  );

  test("sends a stranger on a gig path to the login without asking who mixes it", async () => {
    const mixes = vi.fn<Parameters<typeof admission>[2]>(mixesNothing);

    const verdict = await admission(facts("GET", `/%67igs/${fakeId("gig")}`), undefined, mixes);

    expect(verdict).toBe("login");
    expect(mixes).not.toHaveBeenCalled();
  });

  test("lets the crew user open a gig they mix", async () => {
    const gigId = fakeId("gig");

    const verdict = await admission(facts("GET", `/%67igs/${gigId}`), buildAuthUser("crew"), () =>
      Promise.resolve(true),
    );

    expect(verdict).toBe("pass");
  });

  test("answers a malformed escape with a bad request", async () => {
    const verdict = await admission(facts("GET", "/%ZZ"), buildAuthUser("admin"), mixesNothing);

    expect(verdict).toBe("badRequest");
  });
});
