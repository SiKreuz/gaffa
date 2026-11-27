import { resolve } from "$app/paths";

import { todayIso } from "#lib/format.js";
import { topUpSeries } from "#lib/rehearsal/server/rehearsalSeries.service.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { getDiscordConfig } from "#lib/settings/server/settings.service.js";

import { isRunTime } from "../reminder";
import { runDiscordJobs } from "./jobs";
import type { ReminderContext } from "./reminder.service";
import { webhookClient } from "./webhook";

const checkEveryMs = 5 * 60 * 1000;
const retryAfterMs = 60 * 60 * 1000;
const timerKey = Symbol.for("gaffa.discordReminder");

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
  let retryAt = 0;
  let running = false;
  async function dailyRun(now: Date) {
    try {
      await topUpSeries(getDb(), todayIso(now));
    } catch (error: unknown) {
      console.error("Rehearsal series top-up failed", error);
    }
    if (await runDiscordJobs(getDb(), reminderContext(now))) {
      lastRunDay = todayIso(now);
    } else {
      retryAt = now.getTime() + retryAfterMs;
    }
  }
  async function run() {
    if (running || Date.now() < retryAt) {
      return;
    }
    running = true;
    try {
      const now = new Date();
      const { postTime } = await getDiscordConfig(getDb());
      if (isRunTime(now, lastRunDay, postTime)) {
        await dailyRun(now);
      }
    } catch (error: unknown) {
      console.error("Discord reminder run failed", error);
      retryAt = Date.now() + retryAfterMs;
    } finally {
      running = false;
    }
  }
  const tick = () => {
    // oxlint-disable-next-line typescript/no-floating-promises -- run() catches and logs its own errors
    run();
  };
  Reflect.set(globalThis, timerKey, setInterval(tick, checkEveryMs));
  tick();
}
