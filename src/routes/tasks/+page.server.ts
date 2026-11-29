import { listBookingTasks } from "#lib/booking/server/bookingTasks.service.js";
import {
  followedUpAction,
  onBookingPage,
  venueToldAction,
} from "#lib/booking/server/requestActions.js";
import { taskGrouping } from "#lib/checklist/checklist.schema.js";
import { toggleChecklistItemAction } from "#lib/checklist/server/toggleAction.js";
import { listFinanceTasks } from "#lib/finance/server/financeTasks.service.js";
import { todayIso } from "#lib/format.js";
import { listOpenTasks } from "#lib/gig/server/gigOverview.service.js";
import { getDb } from "#lib/server/context.js";
import { getSettings } from "#lib/settings/server/settings.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url }) => {
  const db = getDb();
  const today = todayIso();
  const [tasks, settings, financeTasks] = await Promise.all([
    listOpenTasks(db, today),
    getSettings(db),
    listFinanceTasks(db, today),
  ]);
  return {
    tasks,
    bookingTasks: await listBookingTasks(db, settings, today),
    financeTasks,
    grouping: taskGrouping(url.searchParams.get("group")),
  };
};

export const actions: Actions = {
  toggleChecklistItem: toggleChecklistItemAction,
  followedUp: onBookingPage(followedUpAction),
  venueTold: onBookingPage(venueToldAction),
};
