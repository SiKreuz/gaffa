import { resolve } from "$app/paths";

import { gigEvents } from "#lib/gig/ical.js";
import { listCalendarGigs } from "#lib/gig/server/gigCalendar.service.js";
import { toLocale } from "#lib/i18n/locale.js";
import { calendarFeed } from "#lib/ical/ical.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";
import { findCalendarUser, listMembers } from "#lib/user/server/user.service.js";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params, url }) => {
  const db = getDb();
  const user = await findCalendarUser(db, params.token);
  if (!user) {
    notFound("calendar");
  }
  const here = new URL(url.pathname, config.origin);
  const [gigs, members] = await Promise.all([listCalendarGigs(db, user.id), listMembers(db)]);
  const feed = calendarFeed(
    gigEvents(gigs, {
      now: new Date(),
      locale: toLocale(user.locale),
      members,
      gigUrl: (id) => new URL(resolve("/gigs/[id]", { id }), here).href,
    }),
  );
  return new Response(feed, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "no-cache" },
  });
};
