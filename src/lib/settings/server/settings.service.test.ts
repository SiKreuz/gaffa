import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";

import type { SettingsInput } from "../settings.schema";
import { getHome, getSettings, setHomeLocation, updateSettings } from "./settings.service";

const input: SettingsInput = {
  homeAddress: "München",
  bandSize: 5,
  petrolPrice: 1.9,
  dieselPrice: 1.7,
};

describe("settings", () => {
  test("starts with defaults", async ({ db }) => {
    const settings = await getSettings(db);

    expect(settings).toStrictEqual({
      homeAddress: "",
      bandSize: 4,
      petrolPrice: 1.8,
      dieselPrice: 1.7,
    });
  });

  test("returns the saved settings as a DTO", async ({ db }) => {
    await updateSettings(db, input);
    const settings = await getSettings(db);

    expect(settings).toStrictEqual(input);
  });

  test("keeps the home location while the address stays", async ({ db }) => {
    await updateSettings(db, input);
    await setHomeLocation(db, 48, 11);

    await updateSettings(db, { ...input, bandSize: 4 });
    const home = await getHome(db);

    expect(home).toStrictEqual({ homeAddress: input.homeAddress, homeLat: 48, homeLon: 11 });
  });

  test("forgets the home location when the address changes", async ({ db }) => {
    await updateSettings(db, input);
    await setHomeLocation(db, 48, 11);

    await updateSettings(db, { ...input, homeAddress: "Augsburg" });
    const home = await getHome(db);

    expect(home).toStrictEqual({ homeAddress: "Augsburg", homeLat: null, homeLon: null });
  });
});
