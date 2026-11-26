import { describe, expect, test } from "vitest";

import { locationQuery, postalAddress } from "./venue";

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
