import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { buildAccommodationInput, buildHospitalityInput, test } from "#lib/server/testing.js";

import { updateAccommodation, updateHospitality } from "./hospitality.service";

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

  test("updates the accommodation with its flags as booleans", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const accommodation = buildAccommodationInput({ breakfast: true, accommodationPaid: false });

    await updateAccommodation(db, id, accommodation);
    const gig = await getGig(db, id);

    expect(gig?.accommodation).toStrictEqual(accommodation);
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
