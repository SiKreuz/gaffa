import { describe, expect, vi } from "vitest";

import { getGig, updateBasics } from "#lib/gig/server/gig.service.js";
import { fakeServices } from "#lib/server/routingTesting.js";
import {
  buildGigBasicsInput,
  buildSettingsInput,
  buildTourInput,
  test,
} from "#lib/server/testing.js";
import { updateSettings } from "#lib/settings/server/settings.service.js";
import { createTour } from "#lib/tour/server/tour.service.js";
import { getVenueLocation } from "#lib/venue/server/venue.service.js";
import { locationQuery } from "#lib/venue/venue.js";

import { prepareVenue, routeToGig } from "./routing.service";
import type { RoutingConfig } from "./routing.service";

const settings = buildSettingsInput();

function drivingFromLongitude(config: RoutingConfig, beforeRoute?: () => Promise<void>) {
  const geocode = config.fetch;
  const fetch = vi.fn<RoutingConfig["fetch"]>(async (input, init) => {
    if (!input.pathname.startsWith("/route")) {
      return geocode(input, init);
    }
    await beforeRoute?.();
    const fromLon = Number(input.pathname.split("/").at(-1)?.split(",")[0]);
    return Response.json({ routes: [{ distance: fromLon * 10_000, duration: 3600 }] });
  });
  return { ...config, fetch };
}

function routeCalls(calls: string[]): string[] {
  return calls.filter((path) => path.startsWith("/route"));
}

describe("drives between home and a venue", () => {
  test("reuses the drive from home stored on the venue", async ({ db, insertGig, insertVenue }) => {
    await updateSettings(db, settings);
    const venue = await insertVenue();
    const first = await insertGig({ venueId: venue.id });
    const second = await insertGig({ venueId: venue.id });
    const { config, calls } = fakeServices({
      [settings.homeAddress]: [48.1, 11.5],
      [locationQuery(venue)]: [48.3, 10.9],
    });

    await routeToGig(db, config, first.id);
    const result = await routeToGig(db, config, second.id);

    expect(result).toStrictEqual({ ok: true, distanceKm: 123.5, durationMin: 91 });
    expect((await getGig(db, second.id))?.travel).toMatchObject({ distanceKm: 123.5 });
    expect(await getVenueLocation(db, venue.id)).toMatchObject({
      fromHomeKm: 123.5,
      fromHomeMin: 91,
    });
    expect(routeCalls(calls)).toHaveLength(1);
  });

  test("routes a tour leg from the previous stop each time but reuses the drive home", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    await updateSettings(db, settings);
    const tour = await createTour(db, buildTourInput());
    const previous = await insertVenue();
    const last = await insertVenue();
    const first = await insertGig({ date: "2026-11-01", venueId: previous.id });
    const second = await insertGig({ date: "2026-11-02", venueId: last.id });
    await updateBasics(
      db,
      first.id,
      buildGigBasicsInput({ date: first.date, venueId: previous.id, tourId: tour }),
    );
    await updateBasics(
      db,
      second.id,
      buildGigBasicsInput({ date: second.date, venueId: last.id, tourId: tour }),
    );
    const { config, calls } = fakeServices({
      [settings.homeAddress]: [48.1, 11.5],
      [locationQuery(previous)]: [48.3, 10.9],
      [locationQuery(last)]: [47.9, 12.1],
    });

    await routeToGig(db, config, second.id);
    await routeToGig(db, config, second.id);

    expect((await getGig(db, second.id))?.travel).toMatchObject({ returnKm: 123.5 });
    expect(await getVenueLocation(db, last.id)).toMatchObject({ toHomeKm: 123.5, toHomeMin: 91 });
    expect(routeCalls(calls)).toHaveLength(3);
    expect(calls.filter((path) => path === "/search")).toHaveLength(3);
  });

  test("prepares a venue with its location and both drives", async ({ db, insertVenue }) => {
    await updateSettings(db, settings);
    const venue = await insertVenue();
    const { config, calls } = fakeServices({
      [settings.homeAddress]: [48.1, 11.5],
      [locationQuery(venue)]: [48.3, 10.9],
    });

    const problem = await prepareVenue(db, config, venue.id);
    await prepareVenue(db, config, venue.id);

    expect(problem).toBeUndefined();
    expect(await getVenueLocation(db, venue.id)).toMatchObject({
      lat: 48.3,
      lon: 10.9,
      fromHomeKm: 123.5,
      fromHomeMin: 91,
      toHomeKm: 123.5,
      toHomeMin: 91,
    });
    expect(routeCalls(calls)).toHaveLength(2);
  });

  test("reports why a venue could not be prepared", async ({ db, insertVenue }) => {
    const venue = await insertVenue();
    const { config } = fakeServices({});

    const problem = await prepareVenue(db, config, venue.id);

    expect(problem).toBe("noHome");
  });

  test("stores each direction's own drive", async ({ db, insertVenue }) => {
    await updateSettings(db, settings);
    const venue = await insertVenue();
    const { config } = fakeServices({
      [settings.homeAddress]: [48.1, 11.5],
      [locationQuery(venue)]: [48.3, 10.9],
    });

    await prepareVenue(db, drivingFromLongitude(config), venue.id);
    const location = await getVenueLocation(db, venue.id);

    expect(location).toMatchObject({ fromHomeKm: 115, toHomeKm: 109, toHomeMin: 60 });
  });

  test("drops a drive whose home moved while it was calculated", async ({ db, insertVenue }) => {
    await updateSettings(db, settings);
    const venue = await insertVenue();
    const moved = buildSettingsInput().homeAddress;
    const { config } = fakeServices({
      [settings.homeAddress]: [48.1, 11.5],
      [locationQuery(venue)]: [48.3, 10.9],
    });
    const homeMoves = async () => {
      await updateSettings(db, { ...settings, homeAddress: moved });
    };

    await prepareVenue(db, drivingFromLongitude(config, homeMoves), venue.id);
    const location = await getVenueLocation(db, venue.id);

    expect(location).toMatchObject({ lat: 48.3, fromHomeKm: null });
  });
});
