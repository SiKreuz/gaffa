import { resolve } from "$app/paths";

import { todayIso } from "#lib/format.js";
import { topUpSeries } from "#lib/rehearsal/server/rehearsalSeries.service.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";

import { isRunTime } from "../reminder";
import { runDiscordJobs } from "./jobs";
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
  let running = false;
  async function run() {
    const now = new Date();
    if (running || !isRunTime(now, lastRunDay)) {
      return;
    }
    running = true;
    try {
      await topUpSeries(getDb(), todayIso(now));
    } catch (error: unknown) {
      console.error("Rehearsal series top-up failed", error);
    }
    try {
      if (await runDiscordJobs(getDb(), reminderContext(now))) {
        lastRunDay = todayIso(now);
      }
    } catch (error: unknown) {
      console.error("Discord reminder run failed", error);
    } finally {
      running = false;
    }
  }
  const tick = () => {
    // oxlint-disable-next-line typescript/no-floating-promises -- run() catches and logs its own errors
    run();
  };
  Reflect.set(globalThis, timerKey, setInterval(tick, hourMs));
  tick();
}
