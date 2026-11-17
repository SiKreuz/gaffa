import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import {
  buildAccommodationInput,
  buildHospitalityInput,
  buildLodgingInput,
  test,
} from "#lib/server/testing.js";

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
    const guestIds = [member.id, faker.string.uuid()];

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
    const unknown = faker.string.uuid();
    const hospitality = buildHospitalityInput();
    const accommodation = buildAccommodationInput();

    const found = [
      await updateHospitality(db, id, hospitality),
      await updateHospitality(db, unknown, hospitality),
      await updateAccommodation(db, id, accommodation),
      await updateAccommodation(db, unknown, accommodation),
    ];

    expect(found).toStrictEqual([true, false, true, false]);
  });
});
