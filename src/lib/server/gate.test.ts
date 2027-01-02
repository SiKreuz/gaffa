import { describe, expect, test, vi } from "vitest";

import type { CrewView } from "#lib/gig/crewOffer.types.js";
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

const sees =
  (view?: CrewView): Parameters<typeof admission>[2] =>
  () =>
    Promise.resolve(view);

const seesNothing = sees();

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
    const verdict = await admission(facts(method, target), buildAuthUser(role), seesNothing);

    expect(verdict).toBe("forbidden");
  });

  test.for([
    ["GET", "/gigs/new", "booking"],
    ["GET", "/", "viewer"],
    ["GET", "/finances/", "crew"],
  ] as const)("lets %s %s through for a %s", async ([method, target, role]) => {
    const verdict = await admission(facts(method, target), buildAuthUser(role), seesNothing);

    expect(verdict).toBe("pass");
  });

  test.for(["/login", "/%6cogin", "/login/"])("lets a stranger open %s", async (target) => {
    const verdict = await admission(facts("GET", target), undefined, seesNothing);

    expect(verdict).toBe("pass");
  });

  test("sends a stranger to the login otherwise", async () => {
    const verdict = await admission(facts("GET", "/%67igs"), undefined, seesNothing);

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
    const viewOf = vi.fn<Parameters<typeof admission>[2]>(seesNothing);

    const verdict = await admission(facts("GET", `${prefix}${gigId}${suffix}`), crew, viewOf);

    expect(verdict).toBe("notFound");
    expect(viewOf).toHaveBeenCalledWith({ gigId, userId: crew.id });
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
      const viewOf = vi.fn<Parameters<typeof admission>[2]>(seesNothing);

      const verdict = await admission(
        facts("GET", `${prefix}${fakeId("gig")}${suffix}`),
        buildAuthUser(role),
        viewOf,
      );

      expect(verdict).toBe("pass");
      expect(viewOf).not.toHaveBeenCalled();
    },
  );

  test("sends a stranger on a gig path to the login without asking who mixes it", async () => {
    const viewOf = vi.fn<Parameters<typeof admission>[2]>(seesNothing);

    const verdict = await admission(facts("GET", `/%67igs/${fakeId("gig")}`), undefined, viewOf);

    expect(verdict).toBe("login");
    expect(viewOf).not.toHaveBeenCalled();
  });

  test.for([
    ["GET", ""],
    ["GET", "/"],
  ] as const)("lets crew reach an open offer with %s %s", async ([method, suffix]) => {
    const target = `/gigs/${fakeId("gig")}${suffix}`;

    const verdict = await admission(facts(method, target), buildAuthUser("crew"), sees("offer"));

    expect(verdict).toBe("pass");
  });

  test.for(["?/crewAnswer", "/?/crewAnswer"])(
    "leaves every crew answer to the action without looking the gig up: %s",
    async (suffix) => {
      const viewOf = vi.fn<Parameters<typeof admission>[2]>(seesNothing);
      const target = `/gigs/${fakeId("gig")}${suffix}`;

      const verdict = await admission(facts("POST", target), buildAuthUser("crew"), viewOf);

      expect(verdict).toBe("pass");
      expect(viewOf).not.toHaveBeenCalled();
    },
  );

  test.for([
    ["POST", "/gigs/not-an-id?/crewAnswer"],
    ["POST", `/gigs/${fakeId("gig")}?/crewAnswer&/takeSeat`],
    ["POST", `/gigs/${fakeId("gig")}?/takeSeat&/crewAnswer`],
    ["GET", `/gigs/${fakeId("gig")}?/crewAnswer`],
  ] as const)("keeps a closed gig hidden from %s %s", async ([method, target]) => {
    const verdict = await admission(facts(method, target), buildAuthUser("crew"), seesNothing);

    expect(verdict).toBe("notFound");
  });

  test.for([
    ["HEAD", ""],
    ["POST", "?/takeSeat"],
    ["POST", "?/leaveCar"],
    ["POST", "?/sleepHere"],
    ["POST", "?/leaveLodging"],
    ["POST", "?/addEntry"],
    ["POST", "?/updateEntry"],
    ["POST", "?/deleteEntry"],
    ["POST", "?/takeSeat&/crewAnswer"],
    ["GET", "/daysheet"],
    ["GET", "/daysheet/"],
    ["GET", "/%64aysheet"],
    ["HEAD", "/daysheet"],
    ["GET", "/setlist"],
    ["GET", "/setlist/"],
    ["GET", "/files/anything"],
    ["HEAD", "/files/anything"],
  ] as const)("hides everything else of an open offer: %s %s", async ([method, suffix]) => {
    const target = `/gigs/${fakeId("gig")}${suffix}`;

    const verdict = await admission(facts(method, target), buildAuthUser("crew"), sees("offer"));

    expect(verdict).toBe("notFound");
  });

  test.for([
    ["POST", ""],
    ["POST", "?/tech"],
    ["POST", "/daysheet?/crewAnswer"],
  ] as const)("refuses editing an open offer: %s %s", async ([method, suffix]) => {
    const target = `/gigs/${fakeId("gig")}${suffix}`;

    const verdict = await admission(facts(method, target), buildAuthUser("crew"), sees("offer"));

    expect(verdict).toBe("forbidden");
  });

  test("lets the crew user open a gig they mix", async () => {
    const gigId = fakeId("gig");

    const verdict = await admission(
      facts("GET", `/%67igs/${gigId}`),
      buildAuthUser("crew"),
      sees("full"),
    );

    expect(verdict).toBe("pass");
  });

  test("answers a malformed escape with a bad request", async () => {
    const verdict = await admission(facts("GET", "/%ZZ"), buildAuthUser("admin"), seesNothing);

    expect(verdict).toBe("badRequest");
  });
});
