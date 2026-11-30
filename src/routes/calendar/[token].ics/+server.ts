import { toLocale } from "#lib/i18n/locale.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";
import { findCalendarUser } from "#lib/user/server/user.service.js";

import type { RequestHandler } from "./$types";
import { feedFor } from "./feed.server";

export const GET: RequestHandler = async ({ params, url }) => {
  const db = getDb();
  const user = await findCalendarUser(db, params.token);
  if (!user) {
    notFound("calendar");
  }
  const here = new URL(url.pathname, config.origin);
  const feed = await feedFor(
    db,
    { id: user.id, roles: user.roles, locale: toLocale(user.locale) },
    here,
  );
  return new Response(feed, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "no-cache" },
  });
};
