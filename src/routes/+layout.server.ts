import { countDueFollowUps } from "#lib/booking/server/booking.service.js";
import { todayIso } from "#lib/format.js";
import { countOverdueGigTasks } from "#lib/gig/server/gigOverview.service.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { getBranding, getDiscordReminderDays } from "#lib/settings/server/settings.service.js";
import { accountUrl } from "#lib/user/account.js";
import { can } from "#lib/user/permissions.js";

import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async ({ locals }) => ({
  user: locals.user,
  locale: locals.locale,
  overdueTasks: can(locals.user?.role, "edit")
    ? await countOverdueGigTasks(getDb(), todayIso())
    : 0,
  dueFollowUps: can(locals.user?.role, "band") ? await countDueFollowUps(getDb(), todayIso()) : 0,
  discordReminderDays: locals.user ? await getDiscordReminderDays(getDb()) : null,
  branding: await getBranding(getDb()),
  accountUrl: locals.user ? accountUrl(config.oidcIssuer) : null,
});
