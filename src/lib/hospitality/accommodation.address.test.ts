import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { addressLine } from "#lib/address/address.js";
import { buildPickedAddress } from "#lib/testing/addressFixtures.js";

import { needsPicking, placing, spotAddress } from "./accommodation";

describe("spot addresses", () => {
  test("shows a stored spot address as the picked one", () => {
    const address = faker.location.streetAddress();

    const shown = spotAddress({ address, lat: 48.4, lon: null });

    expect(shown).toMatchObject({ street: address, lat: 48.4, lon: null });
  });

  test("shows nothing for a spot without address", () => {
    const shown = spotAddress({ address: "", lat: null, lon: null });

    expect(shown).toBeNull();
  });

  test("places a spot at a picked address", () => {
    const spot = { address: "", lat: null, lon: null };
    const picked = buildPickedAddress();

    placing(spot)(picked);

    expect(spot).toStrictEqual({ address: addressLine(picked), lat: picked.lat, lon: picked.lon });
  });

  test("clears the address of a spot", () => {
    const spot = { address: faker.location.streetAddress(), lat: 48.4, lon: 9.98 };

    placing(spot)(null);

    expect(spot).toStrictEqual({ address: "", lat: null, lon: null });
  });
});

describe("needsPicking", () => {
  test.for([
    [{ address: "", lat: null, lon: null }, false],
    [{ address: "Hauptstr. 1, 89073 Ulm", lat: 48.4, lon: 9.98 }, false],
    [{ address: "Hauptstr. 1, 89073 Ulm", lat: null, lon: null }, true],
  ] as const)("asks to pick %o again: %s", ([spot, expected]) => {
    expect(needsPicking(spot)).toBe(expected);
  });
});
