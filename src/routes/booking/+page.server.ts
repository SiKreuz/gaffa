import { listActs } from "#lib/act/server/act.service.js";
import { parseBookingQuery } from "#lib/booking/options.js";
import { listOptions } from "#lib/booking/server/booking.service.js";
import {
  closeRequestAction,
  followedUpAction,
  onBookingPage,
  venueToldAction,
} from "#lib/booking/server/requestActions.js";
import { venueYesAction } from "#lib/booking/server/venueYesActions.js";
import { listAllContacts } from "#lib/contact/server/contact.service.js";
import { isPastFestival } from "#lib/festival/festival.js";
import { listFestivals } from "#lib/festival/server/festival.service.js";
import { todayIso } from "#lib/format.js";
import { getDb } from "#lib/server/context.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { withRoutes } from "#lib/travel/server/autoRoute.js";
import { listMembers } from "#lib/user/server/user.service.js";
import { listVenues } from "#lib/venue/server/venue.service.js";

import type { Actions, PageServerLoad } from "./$types";
import { createAction } from "./create.server";

export const load: PageServerLoad = async ({ url }) => {
  const db = getDb();
  const today = todayIso();
  const [settings, venues, acts, festivals, contacts, members] = await Promise.all([
    getSettings(db),
    listVenues(db),
    listActs(db),
    listFestivals(db),
    listAllContacts(db),
    listMembers(db),
  ]);
  return {
    options: await listOptions(db, settings, today),
    venues,
    acts,
    festivals: festivals.filter((festival) => !isPastFestival(festival, today)),
    contacts,
    members,
    query: parseBookingQuery(url.searchParams),
    today,
  };
};

export const actions: Actions = {
  create: createAction,
  followedUp: onBookingPage(followedUpAction),
  closeRequest: onBookingPage(withRoutes(closeRequestAction)),
  venueTold: onBookingPage(venueToldAction),
  venueYes: onBookingPage(withRoutes(venueYesAction)),
};
