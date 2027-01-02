import { countDueFollowUps } from "#lib/booking/server/booking.service.js";
import { countUnansweredOffers } from "#lib/gig/server/crewOffer.service.js";
import { countOverdueGigTasks } from "#lib/gig/server/gigOverview.service.js";
import { currentDay } from "#lib/server/clock.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { getBranding, getDiscordReminder } from "#lib/settings/server/settings.service.js";
import { accountUrl } from "#lib/user/account.js";
import { can } from "#lib/user/permissions.js";

import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async ({ locals }) => ({
  user: locals.user,
  locale: locals.locale,
  overdueTasks: can(locals.user?.roles, "edit")
    ? await countOverdueGigTasks(getDb(), currentDay())
    : 0,
  dueFollowUps: can(locals.user?.roles, "band")
    ? await countDueFollowUps(getDb(), currentDay())
    : 0,
  unansweredOffers:
    locals.user && !can(locals.user.roles, "band")
      ? await countUnansweredOffers(getDb(), locals.user.id)
      : 0,
  discordReminder: locals.user ? await getDiscordReminder(getDb()) : null,
  branding: await getBranding(getDb()),
  accountUrl: locals.user ? accountUrl(config.oidcIssuer) : null,
});
