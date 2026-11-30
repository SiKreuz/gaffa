import { faker } from "@faker-js/faker";
import { assert, beforeEach, describe, expect, vi } from "vitest";
import { z } from "zod";

import { venueIdSchema } from "#lib/ids.js";
import { insertMember, toolContext } from "#lib/server/mcpTesting.js";
import { buildVenueInput, test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { prepareVenueInBackground, rerouteAround } from "#lib/travel/server/autoRoute.js";
import { createVenue, getVenue } from "#lib/venue/server/venue.service.js";

import { venueTools } from "./venueTools";

vi.mock(import("#lib/travel/server/autoRoute.js"), () => ({
  prepareVenueInBackground: vi.fn<() => undefined>(),
  rerouteAround: vi.fn<() => Promise<undefined>>(),
}));

const byName = (name: string) => {
  const found = venueTools.find((candidate) => candidate.name === name);
  assert(found);
  return found;
};

const created = z.object({ id: venueIdSchema });

describe("venue tools", () => {
  beforeEach(() => {
    vi.mocked(prepareVenueInBackground).mockClear();
    vi.mocked(rerouteAround).mockClear();
  });

  test("finds venues by name or city", async ({ db }) => {
    const member = await insertMember(db);
    const venue = buildVenueInput();
    await createVenue(db, venue);
    await createVenue(db, buildVenueInput());

    const outcome = await byName("find_venues").call(
      { query: venue.name },
      toolContext(db, member),
    );

    assert(outcome.ok);
    expect(outcome.data).toMatchObject({ results: [{ name: venue.name, city: venue.city }] });
  });

  test("creates a venue with a picked address", async ({ db }) => {
    const booking = await insertMember(db, ["booking"]);
    const name = faker.company.name();
    const lat = faker.location.latitude();
    const lon = faker.location.longitude();

    const outcome = await byName("create_venue").call(
      { name, address: faker.location.street(), city: faker.location.city(), lat, lon },
      toolContext(db, booking),
    );

    assert(outcome.ok);
    const venue = await getVenue(db, created.parse(outcome.data).id);
    expect(venue).toMatchObject({ name, lat, lon });
    expect(prepareVenueInBackground).toHaveBeenCalledWith(venue?.id);
  });

  test("refuses an address that was not picked", async ({ db }) => {
    const booking = await insertMember(db, ["booking"]);

    const outcome = await byName("create_venue").call(
      { name: faker.company.name(), address: faker.location.street() },
      toolContext(db, booking),
    );

    assert(!outcome.ok);
    expect(outcome.error).toContain("address");
  });

  test("lets a viewer not create venues", async ({ db }) => {
    const viewer = await insertMember(db);

    const outcome = await byName("create_venue").call(
      { name: faker.company.name() },
      toolContext(db, viewer),
    );

    expect(outcome.ok).toBe(false);
  });

  test("changes only the given fields", async ({ db }) => {
    const booking = await insertMember(db, ["booking"]);
    const venue = buildVenueInput({
      lat: faker.location.latitude(),
      lon: faker.location.longitude(),
    });
    const id = await createVenue(db, venue);
    const capacity = faker.number.int({ min: 50, max: 900 });

    const outcome = await byName("update_venue").call({ id, capacity }, toolContext(db, booking));

    assert(outcome.ok);
    expect(await getVenue(db, id)).toMatchObject({
      name: venue.name,
      notes: venue.notes,
      capacity,
    });
    expect(rerouteAround).not.toHaveBeenCalled();
  });

  test("drops the old coordinates when the address changes without new ones", async ({ db }) => {
    const booking = await insertMember(db, ["booking"]);
    const id = await createVenue(
      db,
      buildVenueInput({ lat: faker.location.latitude(), lon: faker.location.longitude() }),
    );

    const outcome = await byName("update_venue").call(
      { id, address: faker.location.street(), city: faker.location.city() },
      toolContext(db, booking),
    );

    assert(!outcome.ok);
    expect(outcome.error).toContain("search_address");
  });

  test("reports an unknown venue", async ({ db }) => {
    const booking = await insertMember(db, ["booking"]);

    const outcome = await byName("update_venue").call(
      { id: fakeId("venue"), capacity: 100 },
      toolContext(db, booking),
    );

    expect(outcome).toStrictEqual({ ok: false, error: "Venue not found." });
  });
});
