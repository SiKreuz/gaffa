import { describe, expect, vi } from "vitest";

import { getGig, updateBasics } from "#lib/gig/server/gig.service.js";
import { fakeServices } from "#lib/server/routingTesting.js";
import { buildGigBasicsInput, buildHomeInput, buildTourInput, test } from "#lib/server/testing.js";
import { getHome, updateHome } from "#lib/settings/server/settings.service.js";
import { createTour } from "#lib/tour/server/tour.service.js";
import { getVenueLocation } from "#lib/venue/server/venue.service.js";
import { locationQuery } from "#lib/venue/venue.js";

import { routeToGig } from "./routing.service";

const settings = buildHomeInput();

describe("routeToGig", () => {
  test("geocodes both ends, caches the coordinates and stores the route", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    await updateHome(db, settings);
    const venue = await insertVenue();
    const { id } = await insertGig({ venueId: venue.id });
    const { config, calls } = fakeServices({
      [settings.homeAddress]: [48.1, 11.5],
      [locationQuery(venue)]: [48.3, 10.9],
    });

    expect(await routeToGig(db, config, id)).toStrictEqual({
      ok: true,
      distanceKm: 123.5,
      durationMin: 91,
    });
    expect((await getGig(db, id))?.travel).toMatchObject({ distanceKm: 123.5, durationMin: 91 });
    expect(await getVenueLocation(db, venue.id)).toMatchObject({ lat: 48.3, lon: 10.9 });
    expect(await getHome(db)).toMatchObject({ homeLat: 48.1, homeLon: 11.5 });

    await routeToGig(db, config, id);

    expect(calls.filter((path) => path === "/search")).toHaveLength(2);
  });

  test("needs a venue and a home address", async ({ db, insertGig, insertVenue }) => {
    const { config } = fakeServices({});
    const withoutVenue = await insertGig();

    expect(await routeToGig(db, config, withoutVenue.id)).toMatchObject({ ok: false });

    const venue = await insertVenue();
    const withVenue = await insertGig({ venueId: venue.id });

    expect(await routeToGig(db, config, withVenue.id)).toStrictEqual({
      ok: false,
      message: "noHome",
    });
  });

  test("reports unknown addresses", async ({ db, insertGig, insertVenue }) => {
    await updateHome(db, settings);
    const venue = await insertVenue();
    const { id } = await insertGig({ venueId: venue.id });
    const { config } = fakeServices({ [settings.homeAddress]: [48.1, 11.5] });

    expect(await routeToGig(db, config, id)).toStrictEqual({
      ok: false,
      message: "venueAddressNotFound",
    });
  });

  const failures = {
    unreachable: () => Promise.reject(new TypeError("fetch failed")),
    overloaded: () => Promise.resolve(new Response("busy", { status: 503 })),
    "not JSON": () => Promise.resolve(new Response("<html></html>")),
    "an error object": () => Promise.resolve(Response.json({ error: "Rate limit exceeded" })),
  };

  test.for(
    (["/search", "/route"] as const).flatMap((service) =>
      Object.entries(failures).map(([failure, answer]) => ({ service, failure, answer })),
    ),
  )(
    "reports the route service as unavailable when $service answers $failure",
    async ({ service, answer }, { db, insertGig, insertVenue }) => {
      vi.spyOn(console, "warn").mockReturnValue();
      await updateHome(db, settings);
      const venue = await insertVenue();
      const { id } = await insertGig({ venueId: venue.id });
      const { config } = fakeServices(
        { [settings.homeAddress]: [48.1, 11.5], [locationQuery(venue)]: [48.3, 10.9] },
        { service, answer },
      );

      const result = await routeToGig(db, config, id);

      expect(result).toStrictEqual({ ok: false, message: "routeServiceUnavailable" });
    },
  );

  test.for([
    { service: "/search", host: "geo.test" },
    { service: "/route", host: "route.test" },
  ] as const)(
    "logs a failed $service without the address",
    async (outage, { db, insertGig, insertVenue }) => {
      const warn = vi.spyOn(console, "warn").mockReturnValue();
      await updateHome(db, settings);
      const venue = await insertVenue();
      const { id } = await insertGig({ venueId: venue.id });
      const refused = Object.assign(new TypeError("Unable to connect"), {
        code: "ECONNREFUSED",
        path: `https://${outage.host}/${settings.homeAddress}`,
      });
      const { config } = fakeServices(
        { [settings.homeAddress]: [48.1, 11.5], [locationQuery(venue)]: [48.3, 10.9] },
        { service: outage.service, answer: () => Promise.reject(refused) },
      );

      await routeToGig(db, config, id);

      expect(warn.mock.calls).toStrictEqual([
        ["Route service failed", outage.host, "TypeError ECONNREFUSED"],
      ]);
    },
  );

  test.for([
    { path: "", prefix: "" },
    { path: "/", prefix: "" },
    { path: "/maps", prefix: "/maps" },
    { path: "/maps/", prefix: "/maps" },
    { path: "/maps ", prefix: "/maps" },
    { path: "/maps?key=1", prefix: "/maps" },
  ])(
    "keeps the path '$path' of the service URLs",
    async ({ path, prefix }, { db, insertGig, insertVenue }) => {
      await updateHome(db, settings);
      const venue = await insertVenue();
      const { id } = await insertGig({ venueId: venue.id });
      const answers: Record<string, unknown> = {
        "geo.test": [{ lat: "48.1", lon: "11.5" }],
        "route.test": { routes: [{ distance: 1000, duration: 60 }] },
      };
      const asked: string[] = [];
      const fetch = (url: URL) => {
        asked.push(url.origin + url.pathname);
        return Promise.resolve(Response.json(answers[url.host]));
      };

      await routeToGig(
        db,
        { geocoderUrl: `https://geo.test${path}`, routerUrl: `https://route.test${path}`, fetch },
        id,
      );

      expect(asked).toStrictEqual([
        `https://geo.test${prefix}/search`,
        `https://geo.test${prefix}/search`,
        `https://route.test${prefix}/route/v1/driving/11.5,48.1;11.5,48.1`,
      ]);
    },
  );

  test("logs a malformed router URL without the coordinates", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const warn = vi.spyOn(console, "warn").mockReturnValue();
    await updateHome(db, settings);
    const venue = await insertVenue();
    const { id } = await insertGig({ venueId: venue.id });
    const { config } = fakeServices({
      [settings.homeAddress]: [48.1, 11.5],
      [locationQuery(venue)]: [48.3, 10.9],
    });

    const result = await routeToGig(db, { ...config, routerUrl: "router.test" }, id);

    expect(result).toStrictEqual({ ok: false, message: "routeServiceUnavailable" });
    expect(warn.mock.calls).toStrictEqual([
      ["Route service failed", undefined, "TypeError ERR_INVALID_URL"],
    ]);
  });

  test("reports no route when the router rejects the route", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    await updateHome(db, settings);
    const venue = await insertVenue();
    const { id } = await insertGig({ venueId: venue.id });
    const noRoute = Response.json({ code: "NoRoute" }, { status: 400 });
    const { config } = fakeServices(
      { [settings.homeAddress]: [48.1, 11.5], [locationQuery(venue)]: [48.3, 10.9] },
      { service: "/route", answer: () => Promise.resolve(noRoute) },
    );

    const result = await routeToGig(db, config, id);

    expect(result).toStrictEqual({ ok: false, message: "noRoute" });
  });

  test("gives up on a service that does not answer in time", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    await updateHome(db, settings);
    const venue = await insertVenue();
    const { id } = await insertGig({ venueId: venue.id });
    const { config, fetch } = fakeServices({});

    await routeToGig(db, config, id);

    expect(fetch.mock.calls[0]?.[1]?.signal).toBeInstanceOf(AbortSignal);
  });

  test("needs a venue at the previous tour stop", async ({ db, insertGig, insertVenue }) => {
    await updateHome(db, settings);
    const tour = await createTour(db, buildTourInput());
    const venue = await insertVenue();
    const first = await insertGig({ date: "2026-11-01" });
    const second = await insertGig({ date: "2026-11-02", venueId: venue.id });
    await updateBasics(db, first.id, buildGigBasicsInput({ date: first.date, tourId: tour }));
    await updateBasics(
      db,
      second.id,
      buildGigBasicsInput({ date: second.date, venueId: venue.id, tourId: tour }),
    );
    const { config } = fakeServices({});

    expect(await routeToGig(db, config, second.id)).toStrictEqual({
      ok: false,
      message: "previousGigNoVenue",
    });
  });
});
