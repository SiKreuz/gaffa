import { parseBookingQuery } from "#lib/booking/options.js";
import { listOptions } from "#lib/booking/server/booking.service.js";
import {
  closeRequestAction,
  followedUpAction,
  onBookingPage,
  venueToldAction,
} from "#lib/booking/server/requestActions.js";
import { venueYesAction } from "#lib/booking/server/venueYesActions.js";
import { currentDay, dayText } from "#lib/server/clock.js";
import { getDb } from "#lib/server/context.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { withRoutes } from "#lib/travel/server/autoRoute.js";
import { listMembers } from "#lib/user/server/user.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url }) => {
  const db = getDb();
  const day = currentDay();
  const [settings, members] = await Promise.all([getSettings(db), listMembers(db)]);
  return {
    options: await listOptions(db, settings, day),
    members,
    query: parseBookingQuery(url.searchParams),
    today: dayText(day),
  };
};

export const actions: Actions = {
  followedUp: onBookingPage(followedUpAction),
  closeRequest: onBookingPage(withRoutes(closeRequestAction)),
  venueTold: onBookingPage(venueToldAction),
  venueYes: onBookingPage(withRoutes(venueYesAction)),
};
