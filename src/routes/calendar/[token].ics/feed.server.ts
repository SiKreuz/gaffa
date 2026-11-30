import { resolve } from "$app/paths";

import type { Role } from "#lib/enums.js";
import { gigEvents } from "#lib/gig/ical.js";
import { listCalendarGigs, listCrewCalendarGigs } from "#lib/gig/server/gigCalendar.service.js";
import type { Locale } from "#lib/i18n/locale.js";
import { calendarFeed } from "#lib/ical/ical.js";
import type { UserId } from "#lib/ids.js";
import { rehearsalEvents } from "#lib/rehearsal/ical.js";
import { listCalendarRehearsals } from "#lib/rehearsal/server/rehearsal.service.js";
import type { Db } from "#lib/server/db.js";
import { getBranding } from "#lib/settings/server/settings.service.js";
import { can } from "#lib/user/permissions.js";
import { listMembers } from "#lib/user/server/user.service.js";

type FeedUser = { id: UserId; roles: readonly Role[]; locale: Locale };

export async function feedFor(db: Db, user: FeedUser, here: URL): Promise<string> {
  const band = can(user.roles, "band");
  const [gigs, rehearsals, members, { bandName }] = await Promise.all([
    band ? listCalendarGigs(db, user.id) : listCrewCalendarGigs(db, user.id),
    band ? listCalendarRehearsals(db, user.id) : [],
    band ? listMembers(db) : [],
    getBranding(db),
  ]);
  const shared = { now: new Date(), locale: user.locale, members };
  return calendarFeed(bandName, [
    ...gigEvents(gigs, {
      ...shared,
      gigUrl: (id) => new URL(resolve("/gigs/[id]", { id }), here).href,
    }),
    ...rehearsalEvents(rehearsals, {
      ...shared,
      rehearsalUrl: (id) => `${new URL(resolve("/rehearsals"), here).href}#rehearsal-${id}`,
    }),
  ]);
}
