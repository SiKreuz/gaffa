import { resolve } from "$app/paths";

import { gigEvents } from "#lib/gig/ical.js";
import { listCalendarGigs } from "#lib/gig/server/gigCalendar.service.js";
import type { Locale } from "#lib/i18n/locale.js";
import { calendarFeed } from "#lib/ical/ical.js";
import { rehearsalEvents } from "#lib/rehearsal/ical.js";
import { listCalendarRehearsals } from "#lib/rehearsal/server/rehearsal.service.js";
import type { Db } from "#lib/server/db.js";
import { getBranding } from "#lib/settings/server/settings.service.js";
import { listMembers } from "#lib/user/server/user.service.js";

type FeedUser = { id: string; locale: Locale };

export async function feedFor(db: Db, user: FeedUser, here: URL): Promise<string> {
  const [gigs, rehearsals, members, { bandName }] = await Promise.all([
    listCalendarGigs(db, user.id),
    listCalendarRehearsals(db, user.id),
    listMembers(db),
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
