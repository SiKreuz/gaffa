import type { Db } from "#lib/server/db.js";

import { sendAnswerReminders } from "./answerReminder.service";
import { sendReminders } from "./reminder.service";
import type { ReminderContext } from "./reminder.service";

export async function runDiscordJobs(db: Db, context: ReminderContext): Promise<boolean> {
  const runs = [await sendReminders(db, context), await sendAnswerReminders(db, context)];
  return runs.every((run) => run === undefined || run.failed === 0);
}
