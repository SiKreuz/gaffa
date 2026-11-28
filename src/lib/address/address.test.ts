import { describe, expect, test } from "vitest";

import { buildPickedAddress } from "#lib/testing/addressFixtures.js";

import {
  addressFields,
  addressKey,
  addressOption,
  coordinateOf,
  postedAddress,
  searchable,
  storedAddress,
} from "./address";

describe("addressOption", () => {
  test("names a place and describes it by its postal address", () => {
    const place = buildPickedAddress({
      name: "Roxy",
      street: "Schillerstraße 1",
      postalCode: "89077",
      city: "Ulm",
      country: "",
    });

    const option = addressOption(place);

    expect(option).toStrictEqual({ label: "Roxy", detail: "Schillerstraße 1, 89077 Ulm" });
  });

  test.for([
    [{ street: "Hauptstr. 1", postalCode: "89073", city: "Ulm" }, "Hauptstr. 1", "89073 Ulm"],
    [{ street: "", postalCode: "", city: "Ulm" }, "Ulm", ""],
    [{ street: "", postalCode: "89073", city: "Ulm" }, "89073 Ulm", ""],
  ] as const)("shows %o as %s with %s", ([parts, label, detail]) => {
    const option = addressOption(buildPickedAddress({ name: "", country: "", ...parts }));

    expect(option).toStrictEqual({ label, detail });
  });

  test("adds the country to the detail", () => {
    const address = buildPickedAddress({ street: "", postalCode: "6020", city: "Innsbruck" });

    const option = addressOption({ ...address, country: "Österreich" });

    expect(option).toStrictEqual({ label: "6020 Innsbruck", detail: "Österreich" });
  });
});

describe("addressKey", () => {
  test("tells apart places at the same spot", () => {
    const address = buildPickedAddress({ name: "" });

    const keys = new Set([addressKey(address), addressKey({ ...address, name: "Roxy" })]);

    expect(keys.size).toBe(2);
  });
});

describe("searchable", () => {
  test.for([
    ["", false],
    ["  Ul ", false],
    ["Ulm", true],
  ] as const)("finds %o searchable: %s", ([query, expected]) => {
    expect(searchable(query)).toBe(expected);
  });
});

describe("storedAddress", () => {
  test("is empty without a postal address", () => {
    const stored = storedAddress({ street: "", postalCode: "", city: "", lat: null, lon: null });

    expect(stored).toBeNull();
  });

  test("keeps the parts and coordinates of a stored address", () => {
    const { street, postalCode, city, lat } = buildPickedAddress();

    const stored = storedAddress({ street, postalCode, city, lat, lon: null });

    expect(stored).toStrictEqual({
      name: "",
      country: "",
      street,
      postalCode,
      city,
      lat,
      lon: null,
    });
  });
});

describe("coordinateOf", () => {
  test.for([
    [undefined, null],
    ["", null],
    ["north", null],
    ["48.39", 48.39],
    ["-9.5", -9.5],
  ] as const)("reads %o as %o", ([posted, expected]) => {
    expect(coordinateOf(posted)).toBe(expected);
  });
});

describe("addressFields", () => {
  test("posts the parts of a picked address like the venue form", () => {
    const address = buildPickedAddress();

    const fields = addressFields(address);

    expect(fields).toStrictEqual({
      address: address.street,
      postalCode: address.postalCode,
      city: address.city,
      lat: String(address.lat),
      lon: String(address.lon),
    });
  });

  test("posts empty fields without an address", () => {
    const fields = addressFields(null);

    expect(fields).toStrictEqual({ address: "", postalCode: "", city: "", lat: "", lon: "" });
  });
});

describe("postedAddress", () => {
  test("posts every part of a picked address", () => {
    const address = buildPickedAddress();

    const posted = postedAddress(address);

    expect(posted).toStrictEqual({
      line: `${address.street}, ${address.postalCode} ${address.city}`,
      street: address.street,
      postalCode: address.postalCode,
      city: address.city,
      lat: String(address.lat),
      lon: String(address.lon),
    });
  });

  test("posts empty parts without an address", () => {
    const posted = postedAddress(null);

    expect(posted).toStrictEqual({
      line: "",
      street: "",
      postalCode: "",
      city: "",
      lat: "",
      lon: "",
    });
  });
});
