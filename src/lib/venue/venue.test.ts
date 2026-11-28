import { describe, expect, test } from "vitest";

import { buildVenue } from "#lib/testing/fixtures.js";

import { locationQuery, postalAddress, venueAddress } from "./venue";

describe("postalAddress", () => {
  test.for([
    {
      address: "Hauptstr. 1",
      postalCode: "89073",
      city: "Ulm",
      expected: "Hauptstr. 1, 89073 Ulm",
    },
    { address: "Hauptstr. 1", postalCode: "", city: "Ulm", expected: "Hauptstr. 1, Ulm" },
    { address: "", postalCode: "89073", city: "Ulm", expected: "89073 Ulm" },
    { address: "Hauptstr. 1", postalCode: "89073", city: "", expected: "Hauptstr. 1, 89073" },
    { address: "", postalCode: "", city: "", expected: "" },
  ])(
    "writes $address/$postalCode/$city as $expected",
    ({ address, postalCode, city, expected }) => {
      const written = postalAddress({ address, postalCode, city });

      expect(written).toBe(expected);
    },
  );
});

describe("locationQuery", () => {
  test.for([
    {
      address: "Hauptstr. 1",
      postalCode: "89073",
      city: "Ulm",
      expected: "Hauptstr. 1, 89073 Ulm",
    },
    { address: "", postalCode: "", city: "Ulm", expected: "Ulm" },
    { address: "", postalCode: "", city: "", expected: "Roxy" },
  ])(
    "locates $address/$postalCode/$city as $expected",
    ({ address, postalCode, city, expected }) => {
      const query = locationQuery({ name: "Roxy", address, postalCode, city });

      expect(query).toBe(expected);
    },
  );
});

describe("venueAddress", () => {
  test("shows the stored address with its coordinates", () => {
    const venue = buildVenue({ lat: 48.39, lon: 9.98 });

    const address = venueAddress(venue);

    expect(address).toStrictEqual({
      name: "",
      country: "",
      street: venue.address,
      postalCode: venue.postalCode,
      city: venue.city,
      lat: 48.39,
      lon: 9.98,
    });
  });

  test("shows the posted address after a failed save", () => {
    const posted = {
      address: "Hauptstr. 1",
      postalCode: "89073",
      city: "Ulm",
      lat: "48.4",
      lon: "",
    };

    const address = venueAddress(buildVenue(), posted);

    expect(address).toMatchObject({ street: "Hauptstr. 1", city: "Ulm", lat: 48.4, lon: null });
  });

  test("is empty for a venue without address", () => {
    const address = venueAddress();

    expect(address).toBeNull();
  });
});
