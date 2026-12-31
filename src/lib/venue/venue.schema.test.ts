import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { buildPickedAddress } from "#lib/testing/addressFixtures.js";
import { formData } from "#lib/testing/formData.js";

import { venueInputSchema } from "./venue.schema";

describe("venueInputSchema", () => {
  test("trims text and fills empty fields", () => {
    const name = faker.company.name();

    const result = parseForm(venueInputSchema, formData({ name: ` ${name} `, capacity: "450" }));

    expect(result).toStrictEqual({
      success: true,
      data: {
        name,
        address: "",
        postalCode: "",
        city: "",
        capacity: 450,
        website: "",
        loadIn: "",
        stage: "",
        notes: "",
        lat: null,
        lon: null,
      },
    });
  });

  test("rejects a website that is not an http link", () => {
    const result = parseForm(
      venueInputSchema,
      formData({ name: faker.company.name(), website: "data:text/html,<b>hi</b>" }),
    );

    expect(result).toMatchObject({ success: false, errors: { website: "invalidLink" } });
  });

  test("treats an empty capacity as unknown", () => {
    const result = parseForm(
      venueInputSchema,
      formData({ name: faker.company.name(), capacity: "" }),
    );

    expect(result).toMatchObject({ success: true, data: { capacity: null } });
  });

  test("requires a name", () => {
    const result = parseForm(venueInputSchema, formData({ name: "  " }));

    expect(result).toMatchObject({ success: false, errors: { name: "nameRequired" } });
  });

  test("rejects a fractional capacity", () => {
    const result = parseForm(
      venueInputSchema,
      formData({ name: faker.company.name(), capacity: "12,5" }),
    );

    expect(result).toMatchObject({ success: false, errors: { capacity: "wholeNumber" } });
  });

  test("refuses a capacity with a thousands separator", () => {
    const result = parseForm(
      venueInputSchema,
      formData({ name: faker.company.name(), capacity: "1.000" }),
    );

    expect(result).toMatchObject({ success: false, errors: { capacity: "thousandsSeparator" } });
  });

  test("takes a picked address with its coordinates", () => {
    const address = buildPickedAddress();

    const result = parseForm(
      venueInputSchema,
      formData({
        name: faker.company.name(),
        address: address.street,
        postalCode: address.postalCode,
        city: address.city,
        lat: String(address.lat),
        lon: String(address.lon),
      }),
    );

    expect(result).toMatchObject({
      success: true,
      data: { address: address.street, lat: address.lat, lon: address.lon },
    });
  });

  test("refuses an address that was typed instead of picked", () => {
    const result = parseForm(
      venueInputSchema,
      formData({ name: faker.company.name(), city: faker.location.city() }),
    );

    expect(result).toMatchObject({ success: false, errors: { address: "addressNotPicked" } });
  });
});
