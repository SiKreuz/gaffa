import { resolve } from "$app/paths";
import { error } from "@sveltejs/kit";

import { toICalendar } from "#lib/gig/ical.js";
import { listCalendarGigs } from "#lib/gig/server/gigCalendar.service.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { findCalendarUser } from "#lib/user/server/user.service.js";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params, url }) => {
  const db = getDb();
  const user = await findCalendarUser(db, params.token);
  if (!user) error(404, "Kalender nicht gefunden");
  const here = new URL(url.pathname, config.origin);
  const feed = toICalendar(await listCalendarGigs(db, user.id), {
    now: new Date(),
    gigUrl: (id) => new URL(resolve("/gigs/[id]", { id }), here).href,
  });
  return new Response(feed, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "no-cache" },
  });
};
