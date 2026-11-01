import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { tourInputSchema, tourTravelInputSchema } from "./tour.schema";

describe("tourInputSchema", () => {
  test("trims the name", () => {
    const result = parseForm(tourInputSchema, formData({ name: " Herbsttour " }));

    expect(result).toStrictEqual({ success: true, data: { name: "Herbsttour" } });
  });

  test("requires a name", () => {
    const result = parseForm(tourInputSchema, formData({ name: " " }));

    expect(result).toMatchObject({ success: false, errors: { name: "Bitte einen Namen angeben" } });
  });
});

describe("tourTravelInputSchema", () => {
  test("parses people, fuel prices with decimal commas and the selected cars", () => {
    const carIds = [faker.string.uuid(), faker.string.uuid()];

    const result = parseForm(
      tourTravelInputSchema,
      formData({
        people: "5",
        petrolPrice: "1,89",
        dieselPrice: "",
        carIds: JSON.stringify(carIds),
      }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { people: 5, petrolPrice: 1.89, dieselPrice: null, carIds },
    });
  });

  test("rejects a fractional number of people", () => {
    const result = parseForm(tourTravelInputSchema, formData({ people: "4,5" }));

    expect(result).toMatchObject({ success: false, errors: { people: "Ganze Zahl angeben" } });
  });
});
