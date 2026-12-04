import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import type { GigId } from "#lib/ids.js";
import {
  buildAccommodationInput,
  buildHospitalityInput,
  buildLodgingInput,
  test,
} from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { updateAccommodation, updateHospitality } from "./hospitality.service";

const anyId: unknown = expect.any(String);

describe("hospitality service", () => {
  test("updates hospitality with catering as a boolean", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const hospitality = buildHospitalityInput({ catering: true });

    await updateHospitality(db, id, hospitality);
    const gig = await getGig(db, id);

    expect(gig?.hospitality).toStrictEqual(hospitality);
  });

  test("clears catering again", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const hospitality = buildHospitalityInput({ catering: true });
    await updateHospitality(db, id, hospitality);

    await updateHospitality(db, id, { ...hospitality, catering: false });
    const gig = await getGig(db, id);

    expect(gig?.hospitality).toStrictEqual({ ...hospitality, catering: false });
  });

  test("stores the sleeping spots in order", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const spots = [buildLodgingInput(), buildLodgingInput()];

    await updateAccommodation(db, id, buildAccommodationInput({ spots }));
    const gig = await getGig(db, id);

    expect(gig?.accommodation).toStrictEqual({
      notNeeded: false,
      spots: spots.map((spot) => ({ ...spot, id: anyId })),
    });
  });

  test("stores the picked coordinates of a spot", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const spot = buildLodgingInput({
      lat: faker.location.latitude(),
      lon: faker.location.longitude(),
    });

    await updateAccommodation(db, id, buildAccommodationInput({ spots: [spot] }));
    const gig = await getGig(db, id);

    expect(gig?.accommodation.spots).toMatchObject([{ lat: spot.lat, lon: spot.lon }]);
  });

  test("replaces the spots wholesale", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateAccommodation(db, id, buildAccommodationInput());
    const spot = buildLodgingInput();

    await updateAccommodation(db, id, buildAccommodationInput({ spots: [spot] }));
    const gig = await getGig(db, id);

    expect(gig?.accommodation.spots).toStrictEqual([{ ...spot, id: anyId }]);
  });

  test("keeps only guests who are members", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const member = await insertUser();
    const guestIds = [member.id, fakeId("user")];

    await updateAccommodation(
      db,
      id,
      buildAccommodationInput({ spots: [buildLodgingInput({ guestIds })] }),
    );
    const gig = await getGig(db, id);

    expect(gig?.accommodation.spots[0]?.guestIds).toStrictEqual([member.id]);
  });

  test("keeps the spots when no accommodation is needed", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const spot = buildLodgingInput();

    await updateAccommodation(db, id, buildAccommodationInput({ notNeeded: true, spots: [spot] }));
    const gig = await getGig(db, id);

    expect(gig?.accommodation).toStrictEqual({ notNeeded: true, spots: [{ ...spot, id: anyId }] });
  });
});

describe("hospitality service for unknown ids", () => {
  test("reports whether the gig exists", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const unknown = fakeId("gig");
    const hospitality = buildHospitalityInput();
    const accommodation = buildAccommodationInput();

    const found = [
      await updateHospitality(db, id, hospitality),
      await updateHospitality(db, unknown, hospitality),
      await updateAccommodation(db, id, accommodation),
      await updateAccommodation(db, unknown, accommodation),
    ];

    expect(found).toStrictEqual([true, false, "saved", "notFound"]);
  });
});

async function spotOfGig(db: Parameters<typeof getGig>[0], gigId: GigId, index = 0) {
  const gig = await getGig(db, gigId);
  const spot = gig?.accommodation.spots[index];
  assert(spot);
  return spot;
}

describe("hospitality service keeping spot ids", () => {
  test("keeps the id of a spot that is saved again", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateAccommodation(db, id, buildAccommodationInput());
    const { id: spotId } = await spotOfGig(db, id);
    const spot = buildLodgingInput({ id: spotId });

    await updateAccommodation(db, id, buildAccommodationInput({ spots: [spot] }));
    const gig = await getGig(db, id);

    expect(gig?.accommodation.spots).toStrictEqual([spot]);
  });

  test("gives a spot of another gig a new id", async ({ db, insertGig }) => {
    const [first, second] = [await insertGig(), await insertGig()];
    await updateAccommodation(db, first.id, buildAccommodationInput());
    const { id: foreignId } = await spotOfGig(db, first.id);

    await updateAccommodation(
      db,
      second.id,
      buildAccommodationInput({ spots: [buildLodgingInput({ id: foreignId })] }),
    );
    const gig = await getGig(db, second.id);

    expect(gig?.accommodation.spots[0]?.id).not.toBe(foreignId);
  });
});

describe("hospitality service for a member without edit rights", () => {
  test("saves when the member moves only themselves", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const [self, other] = [await insertUser(), await insertUser()];
    await updateAccommodation(
      db,
      id,
      buildAccommodationInput({ spots: [buildLodgingInput({ guestIds: [other.id] })] }),
    );
    const { id: spotId } = await spotOfGig(db, id);
    const spots = [buildLodgingInput({ id: spotId, beds: 2, guestIds: [other.id, self.id] })];

    const result = await updateAccommodation(db, id, buildAccommodationInput({ spots }), self.id);
    const gig = await getGig(db, id);

    expect(result).toBe("saved");
    expect(new Set(gig?.accommodation.spots[0]?.guestIds)).toStrictEqual(
      new Set([other.id, self.id]),
    );
  });

  test("refuses to move someone else", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const [self, other] = [await insertUser(), await insertUser()];
    const original = buildAccommodationInput({ spots: [buildLodgingInput()] });
    await updateAccommodation(db, id, original);
    const before = await getGig(db, id);
    const spots = [buildLodgingInput({ guestIds: [other.id] })];

    const result = await updateAccommodation(db, id, buildAccommodationInput({ spots }), self.id);
    const gig = await getGig(db, id);

    expect(result).toBe("othersMoved");
    expect(gig?.accommodation).toStrictEqual(before?.accommodation);
  });

  test("refuses to remove a spot someone else sleeps in", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const [self, other] = [await insertUser(), await insertUser()];
    const spots = [buildLodgingInput({ guestIds: [other.id] }), buildLodgingInput()];
    await updateAccommodation(db, id, buildAccommodationInput({ spots }));
    const empty = await spotOfGig(db, id, 1);

    const result = await updateAccommodation(
      db,
      id,
      buildAccommodationInput({ spots: [buildLodgingInput({ id: empty.id })] }),
      self.id,
    );

    expect(result).toBe("othersMoved");
  });

  test("refuses to join a full spot through the form", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const [self, other] = [await insertUser(), await insertUser()];
    const spots = [buildLodgingInput({ beds: 1, guestIds: [other.id] })];
    await updateAccommodation(db, id, buildAccommodationInput({ spots }));
    const full = await spotOfGig(db, id);
    const joined = buildLodgingInput({ id: full.id, beds: 1, guestIds: [other.id, self.id] });

    const result = await updateAccommodation(
      db,
      id,
      buildAccommodationInput({ spots: [joined] }),
      self.id,
    );

    expect(result).toBe("full");
  });

  test("reports an unknown gig before checking who moves", async ({ db, insertUser }) => {
    const [self, other] = [await insertUser(), await insertUser()];
    const spots = [buildLodgingInput({ guestIds: [other.id] })];

    const result = await updateAccommodation(
      db,
      fakeId("gig"),
      buildAccommodationInput({ spots }),
      self.id,
    );

    expect(result).toBe("notFound");
  });
});
