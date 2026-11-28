import { faker } from "@faker-js/faker";
import { assert, describe, expect, test, vi } from "vitest";

import type { AddressSearchConfig } from "./addressSearch.service";
import { searchAddresses } from "./addressSearch.service";

type Properties = Record<string, string>;

function feature(properties: Properties, [lat, lon] = [faker.location.latitude(), 0]) {
  return { type: "Feature", geometry: { type: "Point", coordinates: [lon, lat] }, properties };
}

function photon(answer: () => Promise<Response>, addressSearchUrl = "https://photon.test") {
  const fetch = vi.fn<AddressSearchConfig["fetch"]>(answer);
  const config: AddressSearchConfig = { addressSearchUrl, fetch };
  return { config, fetch };
}

function answering(...features: ReturnType<typeof feature>[]) {
  return photon(() => Promise.resolve(Response.json({ type: "FeatureCollection", features })));
}

const query = faker.location.street();

function nothingFound() {
  return Promise.resolve(Response.json({ features: [] }));
}

describe("searchAddresses", () => {
  test("maps a place to its name, street, postal code, city and coordinates", async () => {
    const place = {
      name: faker.company.name(),
      street: faker.location.street(),
      housenumber: faker.location.buildingNumber(),
      postcode: faker.location.zipCode(),
      city: faker.location.city(),
      country: faker.location.country(),
      type: "house",
    };
    const lat = faker.location.latitude();
    const lon = faker.location.longitude();
    const { config } = answering(feature(place, [lat, lon]));

    const found = await searchAddresses(config, { query, lang: "de" });

    expect(found).toStrictEqual([
      {
        name: place.name,
        street: `${place.street} ${place.housenumber}`,
        postalCode: place.postcode,
        city: place.city,
        country: place.country,
        lat,
        lon,
      },
    ]);
  });

  test("asks for the query in the user's language near the home address", async () => {
    const near = { lat: faker.location.latitude(), lon: faker.location.longitude() };
    const { config, fetch } = answering();

    await searchAddresses(config, { query, lang: "en", near });

    const url = fetch.mock.calls[0]?.[0];
    assert(url);
    expect(url.origin).toBe("https://photon.test");
    expect(url.pathname).toBe("/api");
    expect(Object.fromEntries(url.searchParams)).toStrictEqual({
      q: query,
      lang: "en",
      limit: "8",
      lat: String(near.lat),
      lon: String(near.lon),
    });
  });

  test("keeps the path of a self-hosted search", async () => {
    const { config, fetch } = photon(nothingFound, "https://geo.test/photon");

    await searchAddresses(config, { query, lang: "de" });

    expect(fetch.mock.calls[0]?.[0].pathname).toBe("/photon/api");
  });

  test("skips a hit with impossible coordinates", async () => {
    const city = faker.location.city();
    const { config } = answering(
      feature({ city, type: "house" }, [123, 0]),
      feature({ city, type: "house" }, [48.4, 9.98]),
    );

    const found = await searchAddresses(config, { query, lang: "de" });

    expect(found).toMatchObject([{ city, lat: 48.4, lon: 9.98 }]);
  });

  test("names a street or a city by the hit's name", async () => {
    const street = faker.location.street();
    const city = faker.location.city();
    const { config } = answering(
      feature({ name: street, postcode: "89073", city, type: "street" }),
      feature({ name: city, type: "city" }),
    );

    const found = await searchAddresses(config, { query, lang: "de" });

    expect(found).toMatchObject([
      { name: "", street, postalCode: "89073", city },
      { name: "", street: "", postalCode: "", city },
    ]);
  });

  test.for([
    [{ street: "Hauptstraße", housenumber: "1 12", type: "house" }, "Hauptstraße 1"],
    [{ housenumber: "12", locality: "Oberdorf", type: "house" }, "Oberdorf 12"],
  ] as const)("writes the street of %o as %s", async ([hit, expected]) => {
    const { config } = answering(feature({ ...hit, city: faker.location.city() }));

    const found = await searchAddresses(config, { query, lang: "de" });

    expect(found).toMatchObject([{ street: expected }]);
  });

  test("names a village without a city by the hit's name", async () => {
    const village = faker.location.city();
    const { config } = answering(feature({ name: village, postcode: "89180", type: "district" }));

    const found = await searchAddresses(config, { query, lang: "de" });

    expect(found).toMatchObject([{ name: "", postalCode: "89180", city: village }]);
  });

  test("leaves out hits without a postal address and repeated ones", async () => {
    const house = { street: faker.location.street(), city: faker.location.city(), type: "house" };
    const { config } = answering(
      feature({ name: faker.location.country(), type: "country" }),
      feature(house),
      feature(house),
    );

    const found = await searchAddresses(config, { query, lang: "de" });

    expect(found).toMatchObject([{ street: house.street, city: house.city }]);
  });

  test.for([
    ["an error status", () => Promise.resolve(new Response("", { status: 502 }))],
    ["an unexpected body", () => Promise.resolve(Response.json({ results: [] }))],
    ["a network failure", () => Promise.reject(new TypeError("fetch failed"))],
  ] as const)("reports the service unavailable on %s", async ([, answer]) => {
    vi.spyOn(console, "warn").mockReturnValue();
    const { config } = photon(answer);

    const found = await searchAddresses(config, { query, lang: "de" });

    expect(found).toBe("unavailable");
  });
});
