import { describe, expect, test } from "vitest";

import { findByName, findVenue, locationQuery, placeName, venueChoices } from "./venue";

const venues = [
  { id: "1", name: "Backstage" },
  { id: "2", name: "Café Kult" },
];

describe("findByName", () => {
  test.for([
    { name: "Backstage", id: "1" },
    { name: "backstage", id: "1" },
    { name: "  BACKSTAGE ", id: "1" },
    { name: "cafe kult", id: "2" },
    { name: "Ampere", id: undefined },
    { name: "", id: undefined },
  ])("finds $name as venue $id", ({ name, id }) => {
    const found = findByName(venues, name);

    expect(found?.id).toBe(id);
  });
});

describe("venueChoices", () => {
  test("adds the city to names that several venues share", () => {
    const cologne = { id: "1", name: "Stadthalle", city: "Köln" };
    const bremen = { id: "2", name: "Stadthalle", city: "Bremen" };
    const unique = { id: "3", name: "Backstage", city: "München" };

    const choices = venueChoices([cologne, bremen, unique]);

    expect(choices).toStrictEqual([
      { venue: cologne, value: "Stadthalle (Köln)" },
      { venue: bremen, value: "Stadthalle (Bremen)" },
      { venue: unique, value: "Backstage" },
    ]);
  });

  test("keeps the bare name of a shared venue without a city", () => {
    const withCity = { id: "1", name: "Stadthalle", city: "Köln" };
    const withoutCity = { id: "2", name: "stadthalle", city: "" };

    const values = venueChoices([withCity, withoutCity]).map((choice) => choice.value);

    expect(values).toStrictEqual(["Stadthalle (Köln)", "stadthalle"]);
  });
});

describe("findVenue", () => {
  const shared = [
    { id: "1", name: "Stadthalle", city: "Köln" },
    { id: "2", name: "Stadthalle", city: "Bremen" },
  ];

  test.for([
    { typed: "Stadthalle (Bremen)", id: "2" },
    { typed: " stadthalle (köln) ", id: "1" },
    { typed: "Stadthalle", id: "1" },
    { typed: "Stadthalle (Hamburg)", id: undefined },
  ])("finds $typed as venue $id", ({ typed, id }) => {
    const found = findVenue(shared, typed);

    expect(found?.id).toBe(id);
  });
});

describe("locationQuery", () => {
  test.for([
    { address: "Hauptstr. 1", city: "Ulm", expected: "Hauptstr. 1, Ulm" },
    { address: "", city: "Ulm", expected: "Ulm" },
    { address: "", city: "", expected: "Roxy" },
  ])("locates $address/$city as $expected", ({ address, city, expected }) => {
    const query = locationQuery({ name: "Roxy", address, city });

    expect(query).toBe(expected);
  });
});

describe("placeName", () => {
  test.for([
    { city: "20095 Hamburg", expected: "Hamburg" },
    { city: "04178 Leipzig", expected: "Leipzig" },
    { city: "  10627 Berlin-Charlottenburg ", expected: "Berlin-Charlottenburg" },
    { city: "D-80331 München", expected: "München" },
    { city: "1010 Wien", expected: "Wien" },
    { city: "Köln", expected: "Köln" },
    { city: "", expected: "" },
  ])("turns $city into $expected", ({ city, expected }) => {
    const name = placeName(city);

    expect(name).toBe(expected);
  });
});
