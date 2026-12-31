import { faker } from "@faker-js/faker/locale/en";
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

    expect(result).toMatchObject({ success: false, errors: { name: "nameRequired" } });
  });
});

describe("tourTravelInputSchema", () => {
  test("parses fuel prices with decimal commas and the selected cars", () => {
    const carIds = [faker.string.uuid(), faker.string.uuid()];

    const result = parseForm(
      tourTravelInputSchema,
      formData({
        petrolPrice: "1,899",
        dieselPrice: "1,699",
        carIds: JSON.stringify(carIds),
      }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { petrolPrice: 1.899, dieselPrice: 1.699, carIds },
    });
  });

  test("leaves empty fuel prices empty", () => {
    const result = parseForm(tourTravelInputSchema, formData({ petrolPrice: "", dieselPrice: "" }));

    expect(result).toMatchObject({
      success: true,
      data: { petrolPrice: null, dieselPrice: null },
    });
  });
});
