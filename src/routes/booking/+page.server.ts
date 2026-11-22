import { parseBookingQuery } from "#lib/booking/options.js";
import { listOptions } from "#lib/booking/server/booking.service.js";
import {
  closeRequestAction,
  followedUpAction,
  onBookingPage,
  venueToldAction,
} from "#lib/booking/server/requestActions.js";
import { todayIso } from "#lib/format.js";
import { getDb } from "#lib/server/context.js";
import { getSettings } from "#lib/settings/server/settings.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url }) => {
  const db = getDb();
  const today = todayIso();
  return {
    options: await listOptions(db, await getSettings(db), today),
    query: parseBookingQuery(url.searchParams),
    today,
  };
};

export const actions: Actions = {
  followedUp: onBookingPage(followedUpAction),
  closeRequest: onBookingPage(closeRequestAction),
  venueTold: onBookingPage(venueToldAction),
};
