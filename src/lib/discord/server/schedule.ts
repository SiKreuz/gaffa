import { resolve } from "$app/paths";

import { todayIso } from "#lib/format.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";

import { isRunTime } from "../reminder";
import { sendReminders } from "./reminder.service";
import type { ReminderContext } from "./reminder.service";
import { webhookClient } from "./webhook";

const hourMs = 60 * 60 * 1000;
const timerKey = Symbol.for("gigorga.discordReminder");

export function reminderContext(now: Date): ReminderContext {
  return {
    client: webhookClient,
    now,
    gigUrl: (id) => new URL(resolve("/gigs/[id]", { id }), config.origin).href,
  };
}

export function startReminderSchedule(): void {
  if (Reflect.has(globalThis, timerKey)) {
    return;
  }
  let lastRunDay: string | null = null;
  async function run() {
    const now = new Date();
    if (!isRunTime(now, lastRunDay)) {
      return;
    }
    try {
      const result = await sendReminders(getDb(), reminderContext(now));
      if (result?.failed === 0) {
        lastRunDay = todayIso(now);
      }
    } catch (error: unknown) {
      console.error("Discord reminder run failed", error);
    }
  }
  const tick = () => {
    // oxlint-disable-next-line typescript/no-floating-promises -- run() catches and logs its own errors
    run();
  };
  Reflect.set(globalThis, timerKey, setInterval(tick, hourMs));
  tick();
}
