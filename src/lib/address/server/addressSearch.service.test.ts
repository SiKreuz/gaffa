import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect, test, vi } from "vitest";

import type { AddressSearchConfig } from "./addressSearch.service";
import { searchAddresses } from "./addressSearch.service";

type Hit = Record<string, string | number>;

const apiKey = faker.string.alphanumeric(32);
const query = faker.location.street();

function result(hit: Hit) {
  return { lat: faker.location.latitude(), lon: faker.location.longitude(), ...hit };
}

function geoapify(answer: () => Promise<Response>) {
  const fetch = vi.fn<AddressSearchConfig["fetch"]>(answer);
  const config: AddressSearchConfig = { apiKey, fetch };
  return { config, fetch };
}

function answering(...results: Hit[]) {
  return geoapify(() => Promise.resolve(Response.json({ results, query: { text: query } })));
}

describe("searchAddresses", () => {
  test("maps an amenity to its name, street, postal code, city and coordinates", async () => {
    const hit = {
      name: faker.company.name(),
      street: faker.location.street(),
      housenumber: faker.location.buildingNumber(),
      postcode: faker.location.zipCode(),
      city: faker.location.city(),
      country: faker.location.country(),
      lat: faker.location.latitude(),
      lon: faker.location.longitude(),
      result_type: "amenity",
    };
    const { config } = answering(hit);

    const found = await searchAddresses(config, { query, lang: "de" });

    expect(found).toStrictEqual([
      {
        name: hit.name,
        street: `${hit.street} ${hit.housenumber}`,
        postalCode: hit.postcode,
        city: hit.city,
        country: hit.country,
        lat: hit.lat,
        lon: hit.lon,
      },
    ]);
  });

  test("names a street or a city by no place", async () => {
    const street = faker.location.street();
    const city = faker.location.city();
    const { config } = answering(
      result({ name: street, street, postcode: "89073", city, result_type: "street" }),
      result({ name: city, result_type: "city" }),
    );

    const found = await searchAddresses(config, { query, lang: "de" });

    expect(found).toMatchObject([
      { name: "", street, postalCode: "89073", city },
      { name: "", street: "", postalCode: "", city },
    ]);
  });

  test.for(["suburb", "district"])("names a %s apart from its city", async (type) => {
    const city = faker.location.city();
    const part = faker.location.street();
    const { config } = answering(
      result({ name: part, postcode: "89077", city, result_type: type }),
      result({ name: city, city, result_type: "city" }),
    );

    const found = await searchAddresses(config, { query, lang: "de" });

    expect(found).toMatchObject([
      { name: part, postalCode: "89077", city },
      { name: "", city },
    ]);
  });

  test("leaves out hits without a postal address and repeated ones", async () => {
    const house = {
      street: faker.location.street(),
      city: faker.location.city(),
      result_type: "building",
    };
    const { config } = answering(
      result({ name: faker.location.country(), result_type: "country" }),
      result(house),
      result(house),
      result({ ...house, lat: 123 }),
    );

    const found = await searchAddresses(config, { query, lang: "de" });

    expect(found).toMatchObject([{ street: house.street, city: house.city }]);
  });

  test("skips a hit it can't read and keeps the others", async () => {
    const city = faker.location.city();
    const { config } = answering({ city, result_type: "building" }, result({ city }));

    const found = await searchAddresses(config, { query, lang: "de" });

    expect(found).toMatchObject([{ city }]);
  });

  test.for(["suburb", "district"])(
    "writes the %s as the street of a house number without one",
    async (field) => {
      const place = faker.location.city();
      const { config } = answering(
        result({ housenumber: "12", [field]: place, city: faker.location.city() }),
      );

      const found = await searchAddresses(config, { query, lang: "de" });

      expect(found).toMatchObject([{ street: `${place} 12` }]);
    },
  );

  test("keeps the name of a place of unknown type", async () => {
    const name = faker.company.name();
    const { config } = answering(
      result({ name, city: faker.location.city(), result_type: "unknown" }),
    );

    const found = await searchAddresses(config, { query, lang: "de" });

    expect(found).toMatchObject([{ name }]);
  });

  test("asks Geoapify for the query in the user's language near the home address", async () => {
    const near = { lat: faker.location.latitude(), lon: faker.location.longitude() };
    const { config, fetch } = answering();

    await searchAddresses(config, { query, lang: "en", near });

    const url = fetch.mock.calls[0]?.[0];
    assert(url);

    expect(`${url.origin}${url.pathname}`).toBe("https://api.geoapify.com/v1/geocode/autocomplete");
    expect(Object.fromEntries(url.searchParams)).toStrictEqual({
      text: query,
      lang: "en",
      limit: "8",
      format: "json",
      apiKey,
      bias: `proximity:${near.lon},${near.lat}`,
    });
  });

  test("leaves out the bias without a home address", async () => {
    const { config, fetch } = answering();

    await searchAddresses(config, { query, lang: "de" });

    expect(fetch.mock.calls[0]?.[0].searchParams.has("bias")).toBe(false);
  });

  test("reports the service unavailable without a key and asks no one", async () => {
    vi.spyOn(console, "warn").mockReturnValue();
    const { config, fetch } = answering();

    const found = await searchAddresses({ ...config, apiKey: "" }, { query, lang: "de" });

    expect(found).toBe("unavailable");
    expect(fetch).not.toHaveBeenCalled();
  });

  test("logs that the key is missing", async () => {
    const warn = vi.spyOn(console, "warn").mockReturnValue();
    const { config } = answering();

    await searchAddresses({ ...config, apiKey: "" }, { query, lang: "de" });

    expect(warn.mock.calls).toStrictEqual([["Address search needs GEOAPIFY_API_KEY"]]);
  });

  test.for([
    ["an error status", () => Promise.resolve(new Response("", { status: 401 }))],
    ["an unexpected body", () => Promise.resolve(Response.json({ features: [] }))],
    ["a network failure", () => Promise.reject(new TypeError(`fetch failed: ${apiKey}`))],
  ] as const)("reports the service unavailable on %s", async ([, answer]) => {
    vi.spyOn(console, "warn").mockReturnValue();
    const { config } = geoapify(answer);

    const found = await searchAddresses(config, { query, lang: "de" });

    expect(found).toBe("unavailable");
  });

  test("logs a failure without the key", async () => {
    const warn = vi.spyOn(console, "warn").mockReturnValue();
    const { config } = geoapify(() => Promise.reject(new TypeError(`fetch failed: ${apiKey}`)));

    await searchAddresses(config, { query, lang: "de" });

    expect(warn.mock.calls).toStrictEqual([["Address search failed", "TypeError"]]);
  });
});
