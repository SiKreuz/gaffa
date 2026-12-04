import { resolve } from "$app/paths";

import { config } from "#lib/server/config.js";

import type { ReminderContext } from "./reminder.service";
import { webhookClient } from "./webhook";

export function reminderContext(now: Temporal.Instant): ReminderContext {
  return {
    client: webhookClient,
    now,
    gigUrl: (id) => new URL(resolve("/gigs/[id]", { id }), config.origin).href,
  };
}
