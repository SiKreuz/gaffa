import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { settingsInputSchema } from "./settings.schema";

describe("home address", () => {
  test("takes a picked home address with its coordinates", () => {
    const homeAddress = faker.location.streetAddress();
    const homeLat = faker.location.latitude();
    const homeLon = faker.location.longitude();

    const result = parseForm(
      settingsInputSchema,
      formData({ homeAddress, homeLat: String(homeLat), homeLon: String(homeLon) }),
    );

    expect(result).toMatchObject({ success: true, data: { homeAddress, homeLat, homeLon } });
  });

  test("refuses a home address that was typed instead of picked", () => {
    const result = parseForm(
      settingsInputSchema,
      formData({ homeAddress: faker.location.streetAddress() }),
    );

    expect(result).toMatchObject({ success: false, errors: { homeAddress: "addressNotPicked" } });
  });
});
