import type { GigStatus } from "#lib/enums.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import type { GigId } from "#lib/ids.js";
import { currentDay, dayText } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import { getDiscordConfig } from "#lib/settings/server/settings.service.js";
import { listMembers } from "#lib/user/server/user.service.js";

import { announcesChange } from "../notices";
import type { NoticeStatus } from "../notices";
import { toStatusNotice } from "../statusNotice";
import { withComingEngineers } from "./comingEngineers";
import type { ReminderContext } from "./reminder.service";
import { postWebhookMessage } from "./webhook";

export type StatusChange = {
  gigId: GigId;
  from: GigStatus | null;
  status: NoticeStatus;
  actorName: string;
};

async function postNotice(
  db: Db,
  { gigId, from, status, actorName }: StatusChange,
  context: ReminderContext,
): Promise<void> {
  if (!announcesChange(from, status)) {
    return;
  }
  const [gig, config] = await Promise.all([getGig(db, gigId), getDiscordConfig(db)]);
  if (gig?.basics.status !== status || config.webhookUrl === "" || !config.notices[status]) {
    return;
  }
  if (status === "confirmed" && gig.basics.date < dayText(currentDay(context.now))) {
    return;
  }
  const message = toStatusNotice(await withComingEngineers(db, gig), {
    status,
    locale: config.locale,
    gigUrl: context.gigUrl(gig.id),
    members: await listMembers(db),
    actorName,
  });
  const posted = await postWebhookMessage(config.webhookUrl, message, context.client);
  if (!posted.ok) {
    console.error("Discord status notice failed", gigId);
  }
}

export async function announceStatus(
  db: Db,
  change: StatusChange,
  context: ReminderContext,
): Promise<void> {
  try {
    await postNotice(db, change, context);
  } catch (error: unknown) {
    console.error("Discord status notice failed", error);
  }
}
