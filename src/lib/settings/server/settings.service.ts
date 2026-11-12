import type { Locale } from "#lib/i18n/locale.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Models, Scalars } from "#lib/server/db.js";

import type { SettingsInput } from "../settings.schema";
import type { Settings } from "../settings.types";
import { toSettings } from "./settings.mapper";

type SettingsRow = Scalars<Models.Settings>;
type Home = Pick<SettingsRow, "homeAddress" | "homeLat" | "homeLon">;

const id = "default";

async function settingsRow(db: Db): Promise<SettingsRow> {
  const existing = await db.orm.Settings.where({ id }).first();
  if (existing) {
    return existing;
  }
  await transaction(db, (tx) => tx.orm.Settings.create({ id }));
  const created = await db.orm.Settings.where({ id }).first();
  if (!created) {
    throw new Error("Settings could not be created");
  }
  return created;
}

export async function getSettings(db: Db): Promise<Settings> {
  return toSettings(await settingsRow(db));
}

export async function getHome(db: Db): Promise<Home> {
  const { homeAddress, homeLat, homeLon } = await settingsRow(db);
  return { homeAddress, homeLat, homeLon };
}

export async function updateSettings(db: Db, input: SettingsInput) {
  const current = await settingsRow(db);
  const moved = current.homeAddress !== input.homeAddress;
  await transaction(db, (tx) =>
    tx.orm.Settings.where({ id }).update(
      moved ? { ...input, homeLat: null, homeLon: null } : input,
    ),
  );
}

export async function setHomeLocation(db: Db, homeLat: number, homeLon: number) {
  await transaction(db, (tx) => tx.orm.Settings.where({ id }).update({ homeLat, homeLon }));
}

export async function setDiscordLocale(db: Db, discordLocale: Locale) {
  await settingsRow(db);
  await transaction(db, (tx) => tx.orm.Settings.where({ id }).update({ discordLocale }));
}

export async function getDiscordWebhookUrl(db: Db): Promise<string> {
  return (await settingsRow(db)).discordWebhookUrl;
}

export async function getDiscordReminderDays(db: Db): Promise<number | null> {
  const { discordWebhookUrl, discordReminderDays } = await settingsRow(db);
  return discordWebhookUrl === "" ? null : discordReminderDays;
}

export async function setDiscordReminderDays(db: Db, discordReminderDays: number) {
  await settingsRow(db);
  await transaction(db, (tx) => tx.orm.Settings.where({ id }).update({ discordReminderDays }));
}

export async function setDiscordWebhookUrl(db: Db, discordWebhookUrl: string) {
  await settingsRow(db);
  await transaction(db, (tx) => tx.orm.Settings.where({ id }).update({ discordWebhookUrl }));
}
