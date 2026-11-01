import { faker } from "@faker-js/faker";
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
        people: "3",
        returnKm: "88,5",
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
        people: 3,
        petrolPrice: 1.89,
        dieselPrice: 1.69,
        tolls: null,
        carIds,
        ownTravel: false,
      },
    });
  });

  test("parses whether the gig overrides its tour", () => {
    const result = parseForm(travelInputSchema, formData({ ownTravel: "on" }));

    expect(result).toMatchObject({ success: true, data: { ownTravel: true } });
  });

  test("rejects a fractional duration", () => {
    const result = parseForm(travelInputSchema, formData({ durationMin: "90,5" }));

    expect(result).toMatchObject({ success: false, errors: { durationMin: "Ganze Zahl angeben" } });
  });
});
