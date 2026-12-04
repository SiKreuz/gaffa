import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import { buildHomeInput, test } from "#lib/server/testing.js";

import {
  getHome,
  getSettings,
  setHomeLocation,
  updateFuelPrices,
  updateHome,
} from "./settings.service";

describe("home and fuel prices", () => {
  test("stores the fuel prices alone", async ({ db }) => {
    const home = buildHomeInput();
    await updateHome(db, home);
    const prices = {
      petrolPrice: faker.number.float({ min: 1.5, max: 2.1, fractionDigits: 2 }),
      dieselPrice: faker.number.float({ min: 1.4, max: 2, fractionDigits: 2 }),
    };

    await updateFuelPrices(db, prices);
    const settings = await getSettings(db);

    expect(settings).toMatchObject({ ...prices, homeAddress: home.homeAddress });
  });

  test("keeps the home location while the address stays", async ({ db }) => {
    const input = buildHomeInput();
    const lat = faker.location.latitude();
    const lon = faker.location.longitude();
    await updateHome(db, input);
    await setHomeLocation(db, lat, lon);

    const result = await updateHome(db, { ...input });
    const home = await getHome(db);

    expect(home).toStrictEqual({ homeAddress: input.homeAddress, homeLat: lat, homeLon: lon });
    expect(result).toBe("saved");
  });

  test("stores the picked home location when the address changes", async ({ db }) => {
    await updateHome(db, buildHomeInput());
    const input = buildHomeInput({
      homeLat: faker.location.latitude(),
      homeLon: faker.location.longitude(),
    });

    await updateHome(db, input);
    const home = await getHome(db);

    expect(home).toStrictEqual({
      homeAddress: input.homeAddress,
      homeLat: input.homeLat,
      homeLon: input.homeLon,
    });
  });

  test("stores coordinates picked for an unchanged home that had none", async ({ db }) => {
    const input = buildHomeInput();
    await updateHome(db, input);
    const homeLat = faker.location.latitude();
    const homeLon = faker.location.longitude();

    await updateHome(db, { ...input, homeLat, homeLon });
    const home = await getHome(db);

    expect(home).toMatchObject({ homeLat, homeLon });
  });

  test("forgets the home location when the address changes", async ({ db }) => {
    const input = buildHomeInput();
    const moved = buildHomeInput();
    await updateHome(db, input);
    await setHomeLocation(db, faker.location.latitude(), faker.location.longitude());

    const result = await updateHome(db, { ...input, homeAddress: moved.homeAddress });
    const home = await getHome(db);

    expect(home).toStrictEqual({ homeAddress: moved.homeAddress, homeLat: null, homeLon: null });
    expect(result).toBe("moved");
  });
});
