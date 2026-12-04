import { isRunTime } from "#lib/discord/reminder.js";
import { runDiscordJobs } from "#lib/discord/server/jobs.js";
import { reminderContext } from "#lib/discord/server/reminderContext.js";
import { todayIso } from "#lib/format.js";
import { freezeEstimates } from "#lib/gig/server/frozenEstimate.service.js";
import { pruneOAuth } from "#lib/oauth/server/connection.service.js";
import { topUpSeries } from "#lib/rehearsal/server/rehearsalSeries.service.js";
import { now, toDate } from "#lib/server/clock.js";
import { getDb } from "#lib/server/context.js";
import { getDiscordConfig } from "#lib/settings/server/settings.service.js";

const checkEveryMs = 5 * 60 * 1000;
const retryAfter = Temporal.Duration.from({ hours: 1 });
const timerKey = Symbol.for("gaffa.dailySchedule");

async function logged(failure: string, job: () => Promise<unknown>): Promise<void> {
  try {
    await job();
  } catch (error: unknown) {
    console.error(failure, error);
  }
}

async function housekeeping(today: string): Promise<void> {
  await logged("Rehearsal series top-up failed", () => topUpSeries(getDb(), today));
  await logged("Freezing gig estimates failed", () => freezeEstimates(getDb(), today));
  await logged("Pruning OAuth clients failed", () => pruneOAuth(getDb()));
}

function discordSchedule() {
  let lastRunDay: string | null = null;
  let retryAt: Temporal.Instant | null = null;
  return async (at: Temporal.Instant) => {
    if (retryAt !== null && Temporal.Instant.compare(at, retryAt) < 0) {
      return;
    }
    try {
      const { postTime } = await getDiscordConfig(getDb());
      if (!isRunTime(toDate(at), lastRunDay, postTime)) {
        return;
      }
      if (await runDiscordJobs(getDb(), reminderContext(at))) {
        lastRunDay = todayIso(toDate(at));
      } else {
        retryAt = at.add(retryAfter);
      }
    } catch (error: unknown) {
      console.error("Discord reminder run failed", error);
      retryAt = now().add(retryAfter);
    }
  };
}

export function startDailySchedule(): void {
  if (Reflect.has(globalThis, timerKey)) {
    return;
  }
  const discordRun = discordSchedule();
  let housekeptOn: string | null = null;
  let running = false;
  async function run() {
    if (running) {
      return;
    }
    running = true;
    try {
      const at = now();
      const today = todayIso(toDate(at));
      if (housekeptOn !== today) {
        housekeptOn = today;
        await housekeeping(today);
      }
      await discordRun(at);
    } finally {
      running = false;
    }
  }
  const tick = () => {
    // oxlint-disable-next-line typescript/no-floating-promises -- run() catches and logs its own errors
    run();
  };
  Reflect.set(globalThis, timerKey, setInterval(tick, checkEveryMs).unref());
  tick();
}
