import { taskGrouping } from "#lib/checklist/checklist.schema.js";
import { toggleChecklistItemAction } from "#lib/checklist/server/toggleAction.js";
import { todayIso } from "#lib/format.js";
import { listOpenTasks } from "#lib/gig/server/gigOverview.service.js";
import { getDb } from "#lib/server/context.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url }) => ({
  tasks: await listOpenTasks(getDb(), todayIso()),
  grouping: taskGrouping(url.searchParams.get("group")),
});

export const actions: Actions = {
  toggleChecklistItem: toggleChecklistItemAction,
};
