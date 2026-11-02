import { todayIso } from "#lib/format.js";
import { countOverdueGigTasks } from "#lib/gig/server/gigOverview.service.js";
import { getDb } from "#lib/server/context.js";
import { getDiscordWebhookUrl } from "#lib/settings/server/settings.service.js";
import { can } from "#lib/user/permissions.js";

import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async ({ locals }) => ({
  user: locals.user,
  locale: locals.locale,
  overdueTasks: can(locals.user?.role, "edit")
    ? await countOverdueGigTasks(getDb(), todayIso())
    : 0,
  discordConfigured: locals.user ? (await getDiscordWebhookUrl(getDb())) !== "" : false,
});
