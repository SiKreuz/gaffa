import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { buildSettingsInput, test } from "#lib/server/testing.js";

import {
  getHome,
  getDiscordReminderDays,
  getDiscordWebhookUrl,
  getSettings,
  setDiscordLocale,
  setDiscordReminderDays,
  setDiscordWebhookUrl,
  setHomeLocation,
  updateSettings,
} from "./settings.service";

describe("settings", () => {
  test("starts with defaults", async ({ db }) => {
    const settings = await getSettings(db);

    expect(settings).toStrictEqual({
      homeAddress: "",
      petrolPrice: 1.8,
      dieselPrice: 1.7,
      discordLocale: "de",
      discordReminderDays: 7,
    });
  });

  test("returns the saved settings as a DTO", async ({ db }) => {
    const input = buildSettingsInput();

    await updateSettings(db, input);
    const settings = await getSettings(db);

    expect(settings).toStrictEqual({ ...input, discordLocale: "de", discordReminderDays: 7 });
  });

  test("stores the Discord language", async ({ db }) => {
    await setDiscordLocale(db, "en");
    const settings = await getSettings(db);

    expect(settings.discordLocale).toBe("en");
  });

  test("stores the Discord reminder days", async ({ db }) => {
    await setDiscordReminderDays(db, 14);
    const settings = await getSettings(db);

    expect(settings.discordReminderDays).toBe(14);
  });

  test.for([
    ["", null],
    ["https://discord.com/api/webhooks/1/abc", 3],
  ] as const)("reports the reminder days for the webhook %o as %o", async ([url, days], { db }) => {
    await setDiscordWebhookUrl(db, url);
    await setDiscordReminderDays(db, 3);

    expect(await getDiscordReminderDays(db)).toBe(days);
  });

  test("keeps the Discord webhook out of the settings DTO", async ({ db }) => {
    const url = faker.internet.url();

    await setDiscordWebhookUrl(db, url);

    expect(await getDiscordWebhookUrl(db)).toBe(url);
    expect(await getSettings(db)).not.toHaveProperty("discordWebhookUrl");
  });

  test("keeps the home location while the address stays", async ({ db }) => {
    const input = buildSettingsInput();
    const lat = faker.location.latitude();
    const lon = faker.location.longitude();
    await updateSettings(db, input);
    await setHomeLocation(db, lat, lon);

    await updateSettings(db, { ...input, petrolPrice: input.petrolPrice + 0.1 });
    const home = await getHome(db);

    expect(home).toStrictEqual({ homeAddress: input.homeAddress, homeLat: lat, homeLon: lon });
  });

  test("forgets the home location when the address changes", async ({ db }) => {
    const input = buildSettingsInput();
    const moved = buildSettingsInput();
    await updateSettings(db, input);
    await setHomeLocation(db, faker.location.latitude(), faker.location.longitude());

    await updateSettings(db, { ...input, homeAddress: moved.homeAddress });
    const home = await getHome(db);

    expect(home).toStrictEqual({ homeAddress: moved.homeAddress, homeLat: null, homeLon: null });
  });
});
