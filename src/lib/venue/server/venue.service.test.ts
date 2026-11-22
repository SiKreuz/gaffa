import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { buildVenueInput, test } from "#lib/server/testing.js";

import {
  findOrCreateVenue,
  getVenue,
  getVenueLocation,
  listVenues,
  setVenueLocation,
  updateVenue,
} from "./venue.service";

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
      [anna, zoe].map(({ id: contactId, venueId, actId, name, phone, email, roles }) => ({
        id: contactId,
        venueId,
        actId,
        name,
        phone,
        email,
        roles,
      })),
    );
  });

  test("returns undefined for an unknown venue", async ({ db }) => {
    const venue = await getVenue(db, faker.string.uuid());

    expect(venue).toBeUndefined();
  });

  test("finds a venue by name ignoring case", async ({ db, insertVenue }) => {
    const { id } = await insertVenue({ name: "Backstage" });

    const found = await findOrCreateVenue(db, "backstage");

    expect(found).toStrictEqual({ id, name: "Backstage" });
  });

  test("finds the venue picked by name and city when two venues share a name", async ({
    db,
    insertVenue,
  }) => {
    const name = faker.company.name();
    await insertVenue({ name, city: "Köln" });
    const bremen = await insertVenue({ name, city: "Bremen" });

    const found = await findOrCreateVenue(db, `${name} (Bremen)`);

    expect(found).toStrictEqual({ id: bremen.id, name });
  });

  test("creates an empty venue for an unknown name", async ({ db }) => {
    const { id } = await findOrCreateVenue(db, "Ampere");
    const venue = await getVenue(db, id);

    expect(venue).toStrictEqual({
      id,
      name: "Ampere",
      address: "",
      postalCode: "",
      city: "",
      capacity: null,
      website: "",
      loadIn: "",
      stage: "",
      notes: "",
      gigs: [],
      contacts: [],
    });
  });

  test("keeps the cached location while the address stays", async ({ db, insertVenue }) => {
    const { id, ...input } = await insertVenue();
    const lat = faker.location.latitude();
    const lon = faker.location.longitude();
    const notes = faker.lorem.sentence();
    await setVenueLocation(db, id, lat, lon);

    await updateVenue(db, id, { ...input, notes });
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
    });
    expect(venue?.notes).toBe(notes);
  });

  test("forgets the cached location when the address changes", async ({ db, insertVenue }) => {
    const { id } = await insertVenue();
    await setVenueLocation(db, id, faker.location.latitude(), faker.location.longitude());
    const input = buildVenueInput();

    await updateVenue(db, id, input);
    const location = await getVenueLocation(db, id);

    expect(location).toStrictEqual({
      id,
      name: input.name,
      address: input.address,
      postalCode: input.postalCode,
      city: input.city,
      lat: null,
      lon: null,
    });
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
    const unknown = faker.string.uuid();

    const found = [await updateVenue(db, id, input), await updateVenue(db, unknown, input)];

    expect(found).toStrictEqual([true, false]);
  });
});
