import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { travelInputSchema } from "./travel.schema";

describe("travelInputSchema", () => {
  test("parses travel with decimal commas and the selected cars", () => {
    const carIds = [faker.string.uuid(), faker.string.uuid()];

    const result = parseForm(
      travelInputSchema,
      formData({
        returnKm: "88,5",
        returnMin: "",
        petrolPrice: "1,89",
        dieselPrice: "1,69",
        carIds: JSON.stringify(carIds),
      }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: {
        distanceKm: null,
        durationMin: null,
        returnKm: 88.5,
        returnMin: null,
        petrolPrice: 1.89,
        dieselPrice: 1.69,
        tolls: null,
        carIds,
        ownTravel: false,
      },
    });
  });

  test("leaves out the drive home when the form does not show it", () => {
    const result = parseForm(travelInputSchema, formData({ tolls: "12,5" }));

    expect(result).toMatchObject({
      success: true,
      data: { returnKm: undefined, returnMin: undefined },
    });
  });

  test("parses whether the gig overrides its tour", () => {
    const result = parseForm(travelInputSchema, formData({ ownTravel: "on" }));

    expect(result).toMatchObject({ success: true, data: { ownTravel: true } });
  });

  test("rejects a negative drive home", () => {
    const result = parseForm(travelInputSchema, formData({ returnKm: "-5" }));

    expect(result).toMatchObject({ success: false, errors: { returnKm: "notNegative" } });
  });

  test("rejects a fractional duration", () => {
    const result = parseForm(travelInputSchema, formData({ durationMin: "90,5" }));

    expect(result).toMatchObject({ success: false, errors: { durationMin: "wholeNumber" } });
  });
});
