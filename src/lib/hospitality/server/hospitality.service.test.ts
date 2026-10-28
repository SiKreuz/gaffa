import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { test } from "#lib/server/testing.js";

import type { AccommodationInput, HospitalityInput } from "../hospitality.schema";
import { updateAccommodation, updateHospitality } from "./hospitality.service";

const hospitality: HospitalityInput = {
  catering: true,
  drinks: "5 Bons",
  buyout: 20,
  hospitalityNotes: "vegan",
};

const accommodation: AccommodationInput = {
  accommodationType: "pension",
  accommodationName: "Lindenhof",
  accommodationAddress: "Lindenweg 3, Jena",
  accommodationLink: "",
  beds: 5,
  checkIn: "14:00",
  breakfast: true,
  accommodationPaid: false,
  accommodationNotes: "",
};

describe("hospitality service", () => {
  test("updates hospitality with catering as a boolean", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    await updateHospitality(db, id, hospitality);
    const gig = await getGig(db, id);

    expect(gig?.hospitality).toStrictEqual(hospitality);
  });

  test("clears catering again", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateHospitality(db, id, hospitality);

    await updateHospitality(db, id, { ...hospitality, catering: false });
    const gig = await getGig(db, id);

    expect(gig?.hospitality).toStrictEqual({ ...hospitality, catering: false });
  });

  test("updates the accommodation with its flags as booleans", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    await updateAccommodation(db, id, accommodation);
    const gig = await getGig(db, id);

    expect(gig?.accommodation).toStrictEqual(accommodation);
  });
});

describe("hospitality service for unknown ids", () => {
  test("reports whether the gig exists", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const unknown = faker.string.uuid();

    const found = [
      await updateHospitality(db, id, hospitality),
      await updateHospitality(db, unknown, hospitality),
      await updateAccommodation(db, id, accommodation),
      await updateAccommodation(db, unknown, accommodation),
    ];

    expect(found).toStrictEqual([true, false, true, false]);
  });
});
