import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { updateAccommodation } from "#lib/hospitality/server/hospitality.service.js";
import type { GigId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { callAs } from "#lib/server/mcpTesting.js";
import { buildAccommodationInput, buildLodgingInput, test } from "#lib/server/testing.js";

const call = (db: Db, args: object) => callAs(db, ["logistics"], "set_accommodation", args);

const pickedAddress = () => ({
  address: faker.location.streetAddress(),
  postalCode: faker.location.zipCode("#####"),
  city: faker.location.city(),
  lat: faker.location.latitude(),
  lon: faker.location.longitude(),
});

const locatedSpot = () =>
  buildLodgingInput({ lat: faker.location.latitude(), lon: faker.location.longitude() });

async function spotOfGig(db: Db, id: GigId) {
  const gig = await getGig(db, id);
  assert(gig);
  const [spot] = gig.accommodation.spots;
  assert(spot);
  return spot;
}

describe("set_accommodation", () => {
  test("marks accommodation as not needed and keeps the spots", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateAccommodation(db, id, buildAccommodationInput({ spots: [locatedSpot()] }));

    const saved = await call(db, { gigId: id, notNeeded: true });

    assert(saved.ok);

    expect((await getGig(db, id))?.accommodation).toMatchObject({
      notNeeded: true,
      spots: [expect.anything()],
    });
  });

  test("adds a spot at a picked address with its guests", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const guest = await insertUser();
    const address = pickedAddress();
    const name = faker.company.name();

    const saved = await call(db, {
      gigId: id,
      spots: [{ type: "hotel", name, beds: 2, guestIds: [guest.id], ...address }],
    });

    assert(saved.ok);

    expect((await getGig(db, id))?.accommodation.spots).toMatchObject([
      {
        type: "hotel",
        name,
        beds: 2,
        address: `${address.address}, ${address.postalCode} ${address.city}`,
        guestIds: [guest.id],
      },
    ]);
  });

  test("changes only the given fields of a spot by its id", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const spot = locatedSpot();
    await updateAccommodation(db, id, buildAccommodationInput({ spots: [spot] }));
    const existing = await spotOfGig(db, id);

    const saved = await call(db, { gigId: id, spots: [{ id: existing.id, paid: !spot.paid }] });

    assert(saved.ok);

    expect((await getGig(db, id))?.accommodation.spots).toStrictEqual([
      { ...existing, paid: !spot.paid },
    ]);
  });

  test("refuses an address without coordinates", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const { lat: _lat, lon: _lon, ...unpicked } = pickedAddress();

    const saved = await call(db, {
      gigId: id,
      spots: [{ name: faker.company.name(), ...unpicked }],
    });

    assert(!saved.ok);

    expect(saved.error).toContain("search_address");
  });

  test("lets a viewer place only themselves", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const other = await insertUser();

    const saved = await callAs(db, [], "set_accommodation", {
      gigId: id,
      spots: [{ name: faker.company.name(), guestIds: [other.id] }],
    });

    assert(!saved.ok);

    expect(saved.error).toContain("logistics");
  });

  test("refuses coordinates without an address", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateAccommodation(db, id, buildAccommodationInput({ spots: [locatedSpot()] }));
    const existing = await spotOfGig(db, id);

    const saved = await call(db, {
      gigId: id,
      spots: [{ id: existing.id, lat: faker.location.latitude(), lon: faker.location.longitude() }],
    });

    assert(!saved.ok);

    expect((await getGig(db, id))?.accommodation.spots).toStrictEqual([existing]);
  });
});
