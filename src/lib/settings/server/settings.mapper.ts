import type { Models, Scalars } from "#lib/server/db.js";

import { settingsSchema } from "../settings.types";
import type { Settings } from "../settings.types";

export function toSettings(row: Scalars<Models.Settings>): Settings {
  return settingsSchema.parse({
    homeAddress: row.homeAddress,
    petrolPrice: row.petrolPrice,
    dieselPrice: row.dieselPrice,
    discordLocale: row.discordLocale,
    discordReminderDays: row.discordReminderDays,
  });
}
