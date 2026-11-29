import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { transaction } from "#lib/server/db.js";
import { buildVenueInput, test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import {
  getVenue,
  getVenueLocation,
  listVenues,
  setVenueHomeRoutes,
  setVenueLocation,
  updateVenue,
  venueName,
} from "./venue.service";

function buildHomeRoutes() {
  return {
    fromHomeKm: faker.number.float({ min: 1, max: 900, fractionDigits: 1 }),
    fromHomeMin: faker.number.int({ min: 1, max: 600 }),
    toHomeKm: faker.number.float({ min: 1, max: 900, fractionDigits: 1 }),
    toHomeMin: faker.number.int({ min: 1, max: 600 }),
  };
}

describe("venues", () => {
  test("lists venues by name as summaries", async ({ db, insertVenue }) => {
    const b = await insertVenue({ name: "backstage" });
    const a = await insertVenue({ name: "Ampere", capacity: null });

    const venues = await listVenues(db);

    expect(venues).toStrictEqual([
      { id: a.id, name: a.name, city: a.city, capacity: null },
      { id: b.id, name: b.name, city: b.city, capacity: b.capacity },
    ]);
  });

  test("returns a venue with its fields and no gigs as a DTO", async ({ db, insertVenue }) => {
    const { id, ...input } = await insertVenue();

    const venue = await getVenue(db, id);

    expect(venue).toStrictEqual({ id, ...input, gigs: [], contacts: [] });
  });

  test("returns the venue's contacts by name as summaries", async ({
    db,
    insertVenue,
    insertContact,
  }) => {
    const { id } = await insertVenue();
    const zoe = await insertContact({ name: "zoe", venueId: id });
    const anna = await insertContact({ name: "Anna", venueId: id });

    const venue = await getVenue(db, id);

    expect(venue?.contacts).toStrictEqual(
      [anna, zoe].map(({ id: contactId, owners, name, phone, email, roles }) => ({
        id: contactId,
        owners,
        name,
        phone,
        email,
        roles,
      })),
    );
  });

  test("returns undefined for an unknown venue", async ({ db }) => {
    const venue = await getVenue(db, fakeId("venue"));

    expect(venue).toBeUndefined();
  });

  test("keeps the cached location while the address stays", async ({ db, insertVenue }) => {
    const { id, ...input } = await insertVenue();
    const lat = faker.location.latitude();
    const lon = faker.location.longitude();
    const notes = faker.lorem.sentence();
    const homeRoutes = buildHomeRoutes();
    await setVenueLocation(db, id, lat, lon);
    await transaction(db, (tx) => setVenueHomeRoutes(tx, { id, lat, lon }, homeRoutes));

    const result = await updateVenue(db, id, { ...input, notes });
    const location = await getVenueLocation(db, id);
    const venue = await getVenue(db, id);

    expect(location).toStrictEqual({
      id,
      name: input.name,
      address: input.address,
      postalCode: input.postalCode,
      city: input.city,
      lat,
      lon,
      ...homeRoutes,
    });
    expect(venue?.notes).toBe(notes);
    expect(result).toStrictEqual({ moved: false });
  });

  test("forgets the cached location and drives when the address changes", async ({
    db,
    insertVenue,
  }) => {
    const { id } = await insertVenue();
    const lat = faker.location.latitude();
    const lon = faker.location.longitude();
    await setVenueLocation(db, id, lat, lon);
    await transaction(db, (tx) => setVenueHomeRoutes(tx, { id, lat, lon }, buildHomeRoutes()));
    const input = buildVenueInput();

    const result = await updateVenue(db, id, input);
    const location = await getVenueLocation(db, id);

    expect(location).toStrictEqual({
      id,
      name: input.name,
      address: input.address,
      postalCode: input.postalCode,
      city: input.city,
      lat: null,
      lon: null,
      fromHomeKm: null,
      fromHomeMin: null,
      toHomeKm: null,
      toHomeMin: null,
    });
    expect(result).toStrictEqual({ moved: true });
  });

  test("stores the picked coordinates of a new venue", async ({ db, insertVenue }) => {
    const lat = faker.location.latitude();
    const lon = faker.location.longitude();
    const { id } = await insertVenue({ lat, lon });

    const location = await getVenueLocation(db, id);

    expect(location).toMatchObject({ lat, lon });
  });

  test("stores the picked coordinates when the address moves", async ({ db, insertVenue }) => {
    const { id } = await insertVenue();
    const input = buildVenueInput({
      lat: faker.location.latitude(),
      lon: faker.location.longitude(),
    });

    await updateVenue(db, id, input);
    const location = await getVenueLocation(db, id);

    expect(location).toMatchObject({ address: input.address, lat: input.lat, lon: input.lon });
  });

  test("stores coordinates picked for an unchanged address that had none", async ({
    db,
    insertVenue,
  }) => {
    const { id, ...input } = await insertVenue();
    const lat = faker.location.latitude();
    const lon = faker.location.longitude();

    await updateVenue(db, id, { ...input, lat, lon });
    const location = await getVenueLocation(db, id);

    expect(location).toMatchObject({ lat, lon });
  });

  test("forgets the cached location when only the postal code changes", async ({
    db,
    insertVenue,
  }) => {
    const { id, ...input } = await insertVenue({ postalCode: "20095" });
    await setVenueLocation(db, id, faker.location.latitude(), faker.location.longitude());

    await updateVenue(db, id, { ...input, postalCode: "20099" });
    const location = await getVenueLocation(db, id);

    expect(location).toMatchObject({ postalCode: "20099", lat: null, lon: null });
  });

  test("forgets the cached location when a venue without address is renamed", async ({
    db,
    insertVenue,
  }) => {
    const { id, ...input } = await insertVenue({ address: "", postalCode: "", city: "" });
    await setVenueLocation(db, id, faker.location.latitude(), faker.location.longitude());

    await updateVenue(db, id, { ...input, name: `${input.name} Club` });
    const location = await getVenueLocation(db, id);

    expect(location).toMatchObject({ lat: null, lon: null });
  });

  test("keeps the cached location when a venue with address is renamed", async ({
    db,
    insertVenue,
  }) => {
    const { id, ...input } = await insertVenue();
    const lat = faker.location.latitude();
    const lon = faker.location.longitude();
    await setVenueLocation(db, id, lat, lon);

    await updateVenue(db, id, { ...input, name: `${input.name} Club` });
    const location = await getVenueLocation(db, id);

    expect(location).toMatchObject({ lat, lon });
  });

  test("ignores drives calculated for a location the venue no longer has", async ({
    db,
    insertVenue,
  }) => {
    const { id } = await insertVenue();
    const lat = faker.location.latitude();
    const lon = faker.location.longitude();
    await setVenueLocation(db, id, lat, lon);

    await transaction(db, (tx) =>
      setVenueHomeRoutes(tx, { id, lat: lat + 1, lon }, buildHomeRoutes()),
    );
    const location = await getVenueLocation(db, id);

    expect(location).toMatchObject({ fromHomeKm: null, toHomeKm: null });
  });

  test("lists the gigs at a venue, newest first", async ({ db, insertVenue, insertGig }) => {
    const venue = await insertVenue();
    const old = await insertGig({ venueId: venue.id, date: "2025-01-01", status: "pending" });
    const recent = await insertGig({ venueId: venue.id, date: "2026-01-01", status: "confirmed" });

    const detail = await getVenue(db, venue.id);

    expect(detail?.gigs).toStrictEqual([
      {
        id: recent.id,
        title: recent.title,
        date: recent.date,
        status: "confirmed",
        invoiceStatus: "open",
        dealType: "fixedFee",
      },
      {
        id: old.id,
        title: old.title,
        date: old.date,
        status: "pending",
        invoiceStatus: "open",
        dealType: "fixedFee",
      },
    ]);
  });
});

describe("venues with unknown ids", () => {
  test("reports whether the venue exists", async ({ db, insertVenue }) => {
    const { id, ...input } = await insertVenue();
    const unknown = fakeId("venue");

    const found = [await updateVenue(db, id, input), await updateVenue(db, unknown, input)];

    expect(found).toStrictEqual([{ moved: false }, false]);
  });

  test("names a venue by id and returns undefined for an unknown one", async ({
    db,
    insertVenue,
  }) => {
    const venue = await insertVenue();

    const names = [await venueName(db, venue.id), await venueName(db, fakeId("venue"))];

    expect(names).toStrictEqual([venue.name, undefined]);
  });
});
